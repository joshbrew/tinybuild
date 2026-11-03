import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";
import { compileSidecar } from "../examples/cpp_sidecar/prepare-sidecar.mjs";
const cwd = await fs.mkdtemp(path.join(os.tmpdir(), "tinybuild-cpp-"));
try {
  await fs.cp(
    fileURLToPath(new URL("../examples/cpp_sidecar/native", import.meta.url)),
    path.join(cwd, "native"),
    { recursive: true },
  );
  const arch = { x64: "x86_64", arm64: "aarch64", ia32: "i686" }[process.arch];
  const platform = {
    win32: "pc-windows-msvc",
    linux: "unknown-linux-gnu",
    darwin: "apple-darwin",
  }[process.platform];
  const executable = await compileSidecar({
    cwd,
    target: arch + "-" + platform,
  });
  const child = spawn(executable, [], {
    stdio: ["pipe", "pipe", "pipe"],
    windowsHide: true,
  });
  let output = "",
    errors = "";
  child.stdout.on("data", (chunk) => {
    output += chunk;
  });
  child.stderr.on("data", (chunk) => {
    errors += chunk;
  });
  const timeout = setTimeout(() => child.kill(), 10000);
  try {
    const exited = new Promise((resolve, reject) => {
      child.on("error", reject);
      child.on("close", (code) =>
        code === 0
          ? resolve()
          : reject(new Error("Sidecar failed: " + code + " " + errors)),
      );
    });
    child.stdin.end("7\n-1\n1000001\n9\n");
    await exited;
    const lines = output.trim().split(/\r?\n/);
    assert.match(lines[0], /^ready \d+$/);
    assert.equal(lines[1], "49");
    assert.match(lines[2], /^error:/);
    assert.match(lines[3], /^error:/);
    assert.equal(lines[4], "81");
    console.log(
      "Real CMake/C++ sidecar passed: readiness, calculations, input validation and EOF shutdown.",
    );
  } finally {
    clearTimeout(timeout);
  }
} finally {
  if (
    path.dirname(cwd) !== path.resolve(os.tmpdir()) ||
    !path.basename(cwd).startsWith("tinybuild-cpp-")
  )
    throw new Error("Unsafe C++ fixture cleanup");
  await fs.rm(cwd, {
    recursive: true,
    force: true,
    maxRetries: 5,
    retryDelay: 100,
  });
}
