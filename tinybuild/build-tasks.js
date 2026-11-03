import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { createHash, randomUUID } from "node:crypto";
import { startTasks, taskOrder } from "./tasks.js";
import { inside, recordOutputs } from "./outputs.js";

export function developmentTasks(tasks = {}) {
  return Object.fromEntries(
    Object.entries(tasks)
      .filter(([, task]) => task.mode !== "build")
      .map(([name, task]) => [
        name,
        {
          ...task,
          dependsOn: (task.dependsOn || []).filter(
            (dependency) => tasks[dependency]?.mode !== "build",
          ),
        },
      ]),
  );
}

export function buildTaskPaths(tasks = {}, cwd) {
  const builds = Object.values(tasks).filter((task) => task.mode === "build");
  return {
    inputs: builds.flatMap((task) =>
      (task.watch || []).map((file) =>
        path.resolve(cwd, task.cwd || ".", file),
      ),
    ),
    outputs: builds.flatMap((task) =>
      Object.values(task.outputs || {}).map((file) => path.resolve(cwd, file)),
    ),
  };
}

// Run compilers once per build batch, outside esbuild's per-format/worker plugins.
// Outputs are staged first so failed compilers never overwrite the live files.
export function createBuildTasks(
  tasks = {},
  { cwd, signal, onProgress, ...options } = {},
) {
  cwd = path.resolve(cwd || process.cwd());
  const order = taskOrder(tasks).filter((name) => tasks[name].mode === "build");
  const destinations = new Set();
  for (const name of order)
    for (const [source, destination] of Object.entries(tasks[name].outputs)) {
      const target = path.resolve(cwd, destination);
      const key = process.platform === "win32" ? target.toLowerCase() : target;
      if (
        path.isAbsolute(source) ||
        !inside(
          path.resolve(cwd, ".tinybuild-stage"),
          path.resolve(cwd, ".tinybuild-stage", source),
        ) ||
        source === "." ||
        !inside(cwd, target) ||
        target === cwd ||
        inside(path.join(cwd, ".tinybuild"), target) ||
        destinations.has(key)
      )
        throw new Error(
          "Invalid or duplicate build task output: " + name + "/" + source,
        );
      destinations.add(key);
    }
  const signatures = new Map();
  let active;
  async function fingerprint(task) {
    const hash = createHash("sha256");
    hash.update(
      JSON.stringify({
        command: task.command,
        args: task.args,
        cwd: task.cwd,
        env: task.env,
      }),
    );
    async function read(filename, ancestors = new Set()) {
      const stat = await fs.stat(filename);
      hash.update(filename + "\0");
      if (stat.isDirectory()) {
        const real = await fs.realpath(filename);
        if (ancestors.has(real))
          throw new Error("Build task input directory cycle: " + filename);
        const parents = new Set([...ancestors, real]);
        for (const entry of (await fs.readdir(filename)).sort()) {
          if (["node_modules", ".git", ".tinybuild"].includes(entry)) continue;
          const child = path.join(filename, entry);
          if (
            Object.values(task.outputs).some((file) =>
              inside(path.resolve(cwd, file), child),
            )
          )
            continue;
          await read(child, parents);
        }
      } else hash.update(await fs.readFile(filename));
    }
    for (const file of task.watch || [])
      await read(path.resolve(cwd, task.cwd || ".", file));
    return hash.digest("hex");
  }
  async function replace(source, target) {
    for (let attempt = 0; ; attempt++) {
      try {
        await fs.rename(source, target);
        return;
      } catch (error) {
        if (
          process.platform !== "win32" ||
          !["EPERM", "EACCES", "EBUSY"].includes(error.code) ||
          attempt >= 7
        )
          throw error;
        await new Promise((resolve) =>
          setTimeout(resolve, Math.min(10 * 2 ** attempt, 200)),
        );
      }
    }
  }
  return {
    async run() {
      const rebuilt = new Set();
      for (const name of order) {
        signal?.throwIfAborted();
        const task = tasks[name];
        const signature = await fingerprint(task);
        const outputs = Object.values(task.outputs).map((file) =>
          path.resolve(cwd, file),
        );
        const present = (
          await Promise.all(
            outputs.map((file) =>
              fs.lstat(file).then(
                (stat) => stat.isFile() && !stat.isSymbolicLink(),
                () => false,
              ),
            ),
          )
        ).every(Boolean);
        if (
          task.watch?.length &&
          present &&
          signatures.get(name) === signature &&
          !(task.dependsOn || []).some((dependency) => rebuilt.has(dependency))
        )
          continue;
        signatures.delete(name);
        const started = performance.now();
        const temp = await fs.mkdtemp(
          path.join(os.tmpdir(), "tinybuild-task-"),
        );
        const staged = path.join(temp, "output");
        const prepared = [];
        const published = [];
        try {
          await fs.mkdir(staged);
          active = await startTasks(
            {
              [name]: {
                ...task,
                mode: "once",
                watch: [],
                dependsOn: [],
                args: (task.args || []).map((arg) =>
                  arg.replaceAll("{outdir}", staged),
                ),
                env: { ...task.env, TINYBUILD_TASK_OUTDIR: staged },
              },
            },
            { cwd, ...options, signal },
          );
          await active.close();
          active = undefined;
          const realRoot = await fs.realpath(cwd);
          for (const [source, destination] of Object.entries(task.outputs)) {
            const input = path.resolve(staged, source);
            const target = path.resolve(cwd, destination);
            if (
              !inside(staged, input) ||
              input === staged ||
              !inside(cwd, target) ||
              target === cwd ||
              inside(path.join(cwd, ".tinybuild"), target)
            )
              throw new Error(
                "Build task output escapes its staging/project folder: " +
                  destination,
              );
            if (
              !(await fs.lstat(input)).isFile() ||
              !inside(await fs.realpath(staged), await fs.realpath(input))
            )
              throw new Error(
                "Build task output must be a staged regular file: " + source,
              );
            // Validate existing ancestors before creating directories or backups.
            let ancestor = path.dirname(target);
            while (
              !(await fs.lstat(ancestor).then(
                () => true,
                (error) => {
                  if (error.code !== "ENOENT") throw error;
                  return false;
                },
              ))
            )
              ancestor = path.dirname(ancestor);
            if (!inside(realRoot, await fs.realpath(ancestor)))
              throw new Error(
                "Build task output follows a directory outside the project: " +
                  destination,
              );
            const old = await fs.lstat(target).catch((error) => {
              if (error.code !== "ENOENT") throw error;
            });
            if (old && (!old.isFile() || old.isSymbolicLink()))
              throw new Error(
                "Build task output must replace a regular file: " + destination,
              );
            const backup = old
              ? path.join(temp, "backup-" + prepared.length)
              : undefined;
            if (backup) await fs.copyFile(target, backup);
            await fs.mkdir(path.dirname(target), { recursive: true });
            const temporary =
              target + "." + randomUUID() + ".tinybuild-task.tmp";
            prepared.push({ target, temporary, backup });
            await fs.copyFile(input, temporary);
          }
          signal?.throwIfAborted();
          for (const item of prepared) {
            await replace(item.temporary, item.target);
            published.push(item);
          }
          await recordOutputs(outputs, { cwd, kind: "task" });
          signatures.set(name, signature);
          rebuilt.add(name);
          onProgress?.({
            target: "tasks",
            task: name,
            phase: "end",
            durationMs: performance.now() - started,
            outputs: await Promise.all(
              outputs.map(async (file) => ({
                path: file,
                bytes: (await fs.stat(file)).size,
              })),
            ),
          });
        } catch (error) {
          signatures.delete(name);
          const failures = [];
          for (const item of published.reverse()) {
            try {
              if (item.backup) await fs.copyFile(item.backup, item.target);
              else await fs.unlink(item.target);
            } catch (failure) {
              failures.push(failure);
            }
          }
          if (failures.length)
            throw new AggregateError(
              [error, ...failures],
              "Build task failed and could not restore every output: " +
                error.message,
            );
          throw error;
        } finally {
          await active?.close();
          active = undefined;
          for (const item of prepared)
            await fs.unlink(item.temporary).catch((error) => {
              if (error.code !== "ENOENT") throw error;
            });
          if (
            path.dirname(temp) !== path.resolve(os.tmpdir()) ||
            !path.basename(temp).startsWith("tinybuild-task-")
          )
            throw new Error("Unsafe task staging cleanup path");
          await fs.rm(temp, { recursive: true, force: true });
        }
      }
    },
    async close() {
      await active?.close();
    },
  };
}
