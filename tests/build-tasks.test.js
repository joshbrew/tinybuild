import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { fixture, until, delay } from "./helpers.js";
import { packager } from "../tinybuild/packager.js";
import { createBuildTasks } from "../tinybuild/build-tasks.js";
import { validateConfig } from "../tinybuild/config-options.js";
import { checkProject } from "../tinybuild/project-check.js";

const compiler = `import fs from 'node:fs/promises';import path from 'node:path';
await fs.mkdir('.tinybuild',{recursive:true});
const value=await fs.readFile('native/value.h','utf8');
const counter='.tinybuild/compiler-count';
await fs.writeFile(counter,String(Number(await fs.readFile(counter,'utf8').catch(()=>0))+1));
await new Promise(resolve=>setTimeout(resolve,50));
await fs.writeFile(path.join(process.env.TINYBUILD_TASK_OUTDIR,'engine.js'),'export const value='+value+';');
if(value==='broken')throw new Error('intentional compiler failure');
console.log('compiler done');`;
const files = {
  "native/value.h": "1",
  "compile.mjs": compiler,
  "index.js": 'import {value} from "./generated/engine.js";console.log(value);',
  "index.html": "hello",
};
function config(server = false) {
  return {
    build: !server,
    bundler: {
      entryPoints: ["index.js"],
      outfile: "dist/index",
      bundleBrowser: true,
      bundleESM: true,
      bundleHTML: true,
      autoInstall: false,
      logLevel: "silent",
    },
    server,
    tasks: {
      engine: {
        mode: "build",
        command: "node",
        args: ["compile.mjs"],
        watch: ["native", "compile.mjs"],
        outputs: { "engine.js": "generated/engine.js" },
      },
    },
  };
}
const count = async (cwd) =>
  Number(
    await fs.readFile(path.join(cwd, ".tinybuild/compiler-count"), "utf8"),
  );

test("build prerequisites run once before every format/HTML pass and skip JS-only edits", async (t) => {
  const cwd = await fixture(t, files);
  const app = await packager(config(), { cwd, tasks: { silent: true } });
  t.after(() => app.close());
  assert.equal(await count(cwd), 1);
  assert.ok(app.bundles[0].browser.html);
  await fs.writeFile(
    path.join(cwd, "index.js"),
    files["index.js"] + "// js edit",
  );
  await app.rebuild(["index.js"]);
  assert.equal(await count(cwd), 1);
  await fs.writeFile(path.join(cwd, "native/value.h"), "2");
  await app.rebuild(["native/value.h"]);
  assert.equal(await count(cwd), 2);
  assert.match(
    await fs.readFile(path.join(cwd, "generated/engine.js"), "utf8"),
    /value=2/,
  );
  await fs.unlink(path.join(cwd, "generated/engine.js"));
  await app.rebuild(["index.js"]);
  assert.equal(await count(cwd), 3);
});

test("failed compilers preserve published artifacts and retry after repair", async (t) => {
  const cwd = await fixture(t, files);
  const app = await packager(config(), { cwd, tasks: { silent: true } });
  t.after(() => app.close());
  const published = await fs.readFile(path.join(cwd, "dist/index.js"));
  await fs.writeFile(path.join(cwd, "native/value.h"), "broken");
  await assert.rejects(app.rebuild(["native/value.h"]), /failed/);
  assert.equal(
    await fs.readFile(path.join(cwd, "generated/engine.js"), "utf8"),
    "export const value=1;",
  );
  assert.deepEqual(
    await fs.readFile(path.join(cwd, "dist/index.js")),
    published,
  );
  await fs.writeFile(path.join(cwd, "native/value.h"), "3");
  await app.rebuild(["native/value.h"]);
  assert.equal(await count(cwd), 3);
  assert.match(
    await fs.readFile(path.join(cwd, "generated/engine.js"), "utf8"),
    /value=3/,
  );
  assert.deepEqual((await fs.readdir(path.join(cwd, "generated"))).sort(), [
    "engine.js",
  ]);
});

test("native header save bursts share one rebuild and do not trigger output feedback loops", async (t) => {
  const cwd = await fixture(t, {
    ...files,
    ...Object.fromEntries(
      Array.from({ length: 10 }, (_, i) => [`native/extra${i}.h`, "before"]),
    ),
  });
  const events = [];
  const app = await packager(
    config({ host: "127.0.0.1", port: 0, delay: 150, extensions: ["js"] }),
    { cwd, tasks: { silent: true }, onEvent: (event) => events.push(event) },
  );
  t.after(() => app.close());
  const original = app.server;
  await Promise.all(
    Array.from({ length: 10 }, (_, i) =>
      fs.writeFile(path.join(cwd, `native/extra${i}.h`), "after"),
    ),
  );
  await until(() => app.stats.builds === 2);
  await delay(400);
  assert.equal(await count(cwd), 2);
  assert.equal(app.stats.builds, 2);
  assert.equal(events.filter((event) => event.type === "built").length, 2);
  assert.equal(app.server, original);
});

test("dependent compiler tasks consume published inputs in order and project checks run them", async (t) => {
  const cwd = await fixture(t, {
    seed: "source",
    "first.mjs":
      "import fs from 'node:fs/promises';await fs.writeFile(process.argv[2]+'/a.js','export const value=7;');",
    "second.mjs":
      "import fs from 'node:fs/promises';await fs.copyFile('generated/a.js',process.argv[2]+'/b.js');",
    "index.js": "import {value} from './generated/b.js';console.log(value);",
  });
  const cfg = {
    server: false,
    bundler: {
      entryPoints: ["index.js"],
      outfile: "dist/index",
      autoInstall: false,
    },
    tasks: {
      first: {
        mode: "build",
        command: "node",
        args: ["first.mjs", "{outdir}"],
        watch: ["seed"],
        outputs: { "a.js": "generated/a.js" },
      },
      second: {
        mode: "build",
        command: "node",
        args: ["second.mjs", "{outdir}"],
        dependsOn: ["first"],
        watch: ["second.mjs"],
        outputs: { "b.js": "generated/b.js" },
      },
      service: { command: "must-not-run" },
    },
    checks: { files: ["generated/a.js", "generated/b.js", "dist/index.js"] },
  };
  assert.equal((await checkProject(cfg, { cwd })).ok, true);
});

test("missing staged outputs and mid-publication failures leave the previous output set intact", async (t) => {
  const cwd = await fixture(t, {
    "a.txt": "old-a",
    "b.txt": "old-b",
    "compile.mjs":
      "import fs from 'node:fs/promises';for(const name of ['a','b'])await fs.writeFile(process.env.TINYBUILD_TASK_OUTDIR+'/'+name+'.txt','new-'+name);",
  });
  const tasks = {
    compiler: {
      mode: "build",
      command: "node",
      args: ["compile.mjs"],
      outputs: { "a.txt": "a.txt", "b.txt": "b.txt" },
    },
  };
  const rename = fs.rename;
  t.mock.method(fs, "rename", async (from, to) => {
    if (to === path.join(cwd, "b.txt"))
      throw Object.assign(new Error("publish failed"), { code: "EIO" });
    return rename(from, to);
  });
  await assert.rejects(
    createBuildTasks(tasks, { cwd, silent: true }).run(),
    /publish failed/,
  );
  assert.equal(await fs.readFile(path.join(cwd, "a.txt"), "utf8"), "old-a");
  assert.equal(await fs.readFile(path.join(cwd, "b.txt"), "utf8"), "old-b");
  t.mock.restoreAll();
  tasks.compiler.outputs["missing.txt"] = "missing.txt";
  await assert.rejects(
    createBuildTasks(tasks, { cwd, silent: true }).run(),
    /ENOENT/,
  );
  assert.equal(await fs.readFile(path.join(cwd, "a.txt"), "utf8"), "old-a");
  assert.equal(
    (await fs.readdir(cwd)).some((name) => name.endsWith(".tmp")),
    false,
  );
});

test("build task validation rejects dependency cycles, service dependencies and escaping outputs", async (t) => {
  const cwd = await fixture(t);
  const task = {
    mode: "build",
    command: "node",
    outputs: { a: "generated/a" },
  };
  assert.ok(
    validateConfig({
      tasks: {
        build: { ...task, dependsOn: ["service"] },
        service: { command: "node" },
      },
    }).errors.length,
  );
  assert.throws(
    () =>
      createBuildTasks(
        { a: { ...task, outputs: { "../a": "generated/a" } } },
        { cwd },
      ),
    /Invalid/,
  );
  assert.throws(
    () =>
      createBuildTasks(
        { a: { ...task, outputs: { a: "../outside" } } },
        { cwd },
      ),
    /Invalid/,
  );
  assert.throws(
    () =>
      createBuildTasks(
        { a: { ...task, dependsOn: ["b"] }, b: { ...task, dependsOn: ["a"] } },
        { cwd },
      ),
    /cycle/,
  );
  for (const duplicate of process.platform === "win32"
    ? ["generated/a", "GENERATED/A"]
    : ["generated/a"])
    assert.throws(
      () =>
        createBuildTasks(
          { a: task, b: { ...task, outputs: { b: duplicate } } },
          { cwd },
        ),
      /duplicate/,
    );
});

test("JSON build output stays parseable when a compiler prints progress", async (t) => {
  const cwd = await fixture(t, files);
  await fs.writeFile(
    path.join(cwd, "tinybuild.config.mjs"),
    "export default " + JSON.stringify(config()),
  );
  const cli = fileURLToPath(
    new URL("../tinybuild/bin/global.js", import.meta.url),
  );
  const { stdout, stderr } = await promisify(execFile)(
    process.execPath,
    [cli, "build", "--json"],
    { cwd },
  );
  assert.deepEqual(
    stdout
      .trim()
      .split(/\r?\n/)
      .map((line) => JSON.parse(line).type),
    ["building", "built", "ready", "closed"],
  );
  assert.match(stderr, /compiler done/);
});

test("cancelling a compiler terminates its process and does not publish staged files", async (t) => {
  const cwd = await fixture(t, {
    "compile.mjs":
      "import fs from 'node:fs/promises';await fs.writeFile('pid',String(process.pid));setInterval(()=>{},1000);",
  });
  const signal = new AbortController();
  const runner = createBuildTasks(
    {
      compile: {
        mode: "build",
        command: "node",
        args: ["compile.mjs"],
        outputs: { a: "generated/a" },
      },
    },
    { cwd, signal: signal.signal, silent: true },
  );
  const operation = runner.run();
  const failed = assert.rejects(operation, /closed|abort/i);
  await until(() =>
    fs.access(path.join(cwd, "pid")).then(
      () => true,
      () => false,
    ),
  );
  const pid = Number(await fs.readFile(path.join(cwd, "pid"), "utf8"));
  signal.abort();
  await failed;
  await runner.close();
  assert.throws(() => process.kill(pid, 0), { code: "ESRCH" });
  await assert.rejects(fs.access(path.join(cwd, "generated/a")), {
    code: "ENOENT",
  });
});

test("initial compiler failures keep a recoverable server and repair readiness", async (t) => {
  const cwd = await fixture(t, { ...files, "native/value.h": "broken" });
  const errors = [];
  const app = await packager(
    config({ host: "127.0.0.1", port: 0, delay: 50 }),
    { cwd, tasks: { silent: true }, onError: (error) => errors.push(error) },
  );
  t.after(() => app.close());
  const original = app.server;
  assert.equal((await fetch(original.url + "/_tinybuild/ready")).status, 503);
  await fs.writeFile(path.join(cwd, "native/value.h"), "4");
  await until(() => app.stats.builds === 1);
  assert.equal((await fetch(original.url + "/_tinybuild/ready")).status, 200);
  assert.equal(app.server, original);
  assert.equal(errors.length, 1);
  assert.match(
    await fs.readFile(path.join(cwd, "generated/engine.js"), "utf8"),
    /value=4/,
  );
});

test("serve runs ordinary service setup while leaving compiler tasks stopped", async (t) => {
  const cwd = await fixture(t, { "index.html": "ready" });
  const app = await packager(
    {
      serve: true,
      server: { host: "127.0.0.1", port: 0 },
      tasks: {
        compiler: {
          mode: "build",
          command: "must-not-run",
          outputs: { out: "generated/out" },
        },
        setup: {
          mode: "once",
          command: "node",
          args: ["-e", "require('fs').writeFileSync('setup-ready','yes')"],
          dependsOn: ["compiler"],
        },
      },
    },
    { cwd, tasks: { silent: true } },
  );
  t.after(() => app.close());
  assert.equal(await fs.readFile(path.join(cwd, "setup-ready"), "utf8"), "yes");
  assert.equal((await fetch(app.server.url)).status, 200);
  await assert.rejects(fs.access(path.join(cwd, "generated/out")), {
    code: "ENOENT",
  });
});

test("native edits during compilation publish one final live update", async (t) => {
  const cwd = await fixture(t, {
    ...files,
    "compile.mjs": compiler.replace(
      "await new Promise(resolve=>setTimeout(resolve,50));",
      "while(value==='2'&&!await fs.access('.tinybuild/release').then(()=>true,()=>false))await new Promise(resolve=>setTimeout(resolve,10));",
    ),
  });
  const events = [];
  const app = await packager(
    config({ host: "127.0.0.1", port: 0, delay: 50 }),
    { cwd, tasks: { silent: true }, onEvent: (event) => events.push(event) },
  );
  t.after(() => app.close());
  await fs.writeFile(path.join(cwd, "native/value.h"), "2");
  await until(async () => (await count(cwd)) === 2);
  await fs.writeFile(path.join(cwd, "native/value.h"), "3");
  await delay(200);
  assert.equal(events.filter((event) => event.type === "built").length, 1);
  await fs.writeFile(path.join(cwd, ".tinybuild/release"), "go");
  await until(() => app.stats.builds === 3);
  await delay(250);
  assert.equal(await count(cwd), 3);
  assert.equal(events.filter((event) => event.type === "built").length, 2);
  assert.match(
    await fs.readFile(path.join(cwd, "generated/engine.js"), "utf8"),
    /value=3/,
  );
});

test("editing compiler settings in the config invalidates its input cache", async (t) => {
  const cwd = await fixture(t, {
    ...files,
    "compile.mjs": compiler.replace(
      "'export const value='+value",
      "'export const value='+(Number(value)*Number(process.env.FACTOR||1))",
    ),
  });
  const cfg = config({ host: "127.0.0.1", port: 0, delay: 50 });
  const filename = path.join(cwd, "tinybuild.config.mjs");
  await fs.writeFile(filename, "export default " + JSON.stringify(cfg));
  const errors = [];
  const app = await packager(cfg, {
    cwd,
    configPath: filename,
    tasks: { silent: true },
    onError: (error) => errors.push(error),
  });
  t.after(() => app.close());
  const original = app.server;
  cfg.tasks.engine.env = { FACTOR: "7" };
  await fs.writeFile(filename, "export default " + JSON.stringify(cfg));
  await until(() => app.stats.builds === 2);
  assert.deepEqual(errors, []);
  assert.equal(app.server, original);
  assert.equal(await count(cwd), 2);
  assert.match(
    await fs.readFile(path.join(cwd, "generated/engine.js"), "utf8"),
    /value=7/,
  );
});

test("build input fingerprints follow linked folders and reject directory cycles", async (t) => {
  const cwd = await fixture(t, files);
  const linked = path.join(cwd, "linked");
  const loop = path.join(cwd, "native/loop");
  await fs.symlink(
    path.join(cwd, "native"),
    linked,
    process.platform === "win32" ? "junction" : "dir",
  );
  const task = config().tasks;
  task.engine.watch = ["linked"];
  const runner = createBuildTasks(task, { cwd, silent: true });
  try {
    await runner.run();
    await runner.run();
    assert.equal(await count(cwd), 1);
    await fs.writeFile(path.join(cwd, "native/value.h"), "9");
    await runner.run();
    assert.equal(await count(cwd), 2);
    await fs.symlink(
      path.join(cwd, "native"),
      loop,
      process.platform === "win32" ? "junction" : "dir",
    );
    await assert.rejects(runner.run(), /directory cycle/);
  } finally {
    await runner.close();
    await fs.unlink(loop).catch((error) => {
      if (error.code !== "ENOENT") throw error;
    });
    await fs.unlink(linked);
  }
});
