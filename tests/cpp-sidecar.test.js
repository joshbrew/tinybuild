import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { compileSidecar } from "../examples/cpp_sidecar/prepare-sidecar.mjs";
import { fixture } from "./helpers.js";

test("CMake sidecar builds use argument arrays and publish the target-named executable", async (t) => {
  const cwd = await fixture(t);
  const calls = [];
  const target =
    { x64: "x86_64", arm64: "aarch64", ia32: "i686" }[process.arch] +
    "-" +
    {
      win32: "pc-windows-msvc",
      linux: "unknown-linux-gnu",
      darwin: "apple-darwin",
    }[process.platform];
  const extension = process.platform === "win32" ? ".exe" : "";
  const result = await compileSidecar({
    cwd,
    target,
    cmake: "CMake path with spaces",
    run: async (command, args, settings) => {
      calls.push({ command, args, settings });
      if (args[0] === "--build") {
        await fs.mkdir(path.join(cwd, ".tinybuild/cpp-build/bin/Release"), {
          recursive: true,
        });
        await fs.writeFile(
          path.join(
            cwd,
            ".tinybuild/cpp-build/bin/Release/tinybuild-math-backend" +
              extension,
          ),
          "compiled fixture",
        );
      }
      return { stdout: "" };
    },
  });
  assert.equal(calls.length, 2);
  assert.equal(calls[0].command, "CMake path with spaces");
  assert.deepEqual(calls[0].args.slice(0, 2), ["-S", path.join(cwd, "native")]);
  assert.deepEqual(calls[1].args, [
    "--build",
    path.join(cwd, ".tinybuild/cpp-build"),
    "--config",
    "Release",
  ]);
  assert.equal(
    result,
    path.join(
      cwd,
      "src-tauri/binaries/tinybuild-math-backend-" + target + extension,
    ),
  );
  assert.equal(await fs.readFile(result, "utf8"), "compiled fixture");
});

test("CMake sidecar failures do not substitute stale binaries or accept malformed target names", async (t) => {
  const cwd = await fixture(t);
  await assert.rejects(
    compileSidecar({
      cwd,
      target: "bad;target",
      run() {
        throw new Error("must not run");
      },
    }),
    /target triple/,
  );
  const target =
    { x64: "x86_64", arm64: "aarch64", ia32: "i686" }[process.arch] +
    "-" +
    {
      win32: "pc-windows-msvc",
      linux: "unknown-linux-gnu",
      darwin: "apple-darwin",
    }[process.platform];
  await assert.rejects(
    compileSidecar({ cwd, target, run: async () => ({ stdout: "" }) }),
    /did not produce/,
  );
  await assert.rejects(
    compileSidecar({
      cwd,
      target,
      run: async () => {
        throw new Error("compiler failed");
      },
    }),
    /compiler failed/,
  );
});
