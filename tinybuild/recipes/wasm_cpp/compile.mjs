import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const run = promisify(execFile);
const output = process.env.TINYBUILD_TASK_OUTDIR;
if (!output)
  throw new Error("Run this compiler through tinybuild's build task.");
const files = ["native/engine.cpp", "native/settings.h", "compile.mjs"];
const hash = createHash("sha256");
for (const file of files)
  hash.update((await fs.readFile(file, "utf8")).replaceAll("\r\n", "\n"));
const digest = hash.digest("hex");
const manifest = JSON.parse(
  await fs.readFile("prebuilt/manifest.json", "utf8"),
);
const names = ["engine.mjs", "engine.wasm"];
let matches = digest === manifest.source;
for (const name of names)
  matches &&=
    createHash("sha256")
      .update(await fs.readFile("prebuilt/" + name))
      .digest("hex") === manifest.files[name];
// The checked compiler output makes the demo usable before installing an SDK.
// Set EMCC to force a real compile, or edit the native source/header.
if (matches && !process.env.EMCC) {
  for (const name of names)
    await fs.copyFile("prebuilt/" + name, path.join(output, name));
} else {
  const args = [
    "native/engine.cpp",
    "-O2",
    "--no-entry",
    "-sMODULARIZE=1",
    "-sEXPORT_ES6=1",
    "-sENVIRONMENT=web,worker",
    '-sEXPORTED_FUNCTIONS=["_sum_squares","_malloc","_free"]',
    '-sEXPORTED_RUNTIME_METHODS=["HEAPF32"]',
    "-o",
    path.join(output, "engine.mjs"),
  ];
  try {
    const compiler =
      process.env.EMCC ||
      (process.platform === "win32" && process.env.EMSDK
        ? path.join(process.env.EMSDK, "upstream/emscripten/emcc.py")
        : "emcc");
    if (compiler.toLowerCase().endsWith(".py"))
      await run(
        process.env.PYTHON || process.env.EMSDK_PYTHON || "python",
        [compiler, ...args],
        { windowsHide: true },
      );
    else await run(compiler, args, { windowsHide: true });
  } catch (error) {
    throw new Error(
      "C++ source needs compilation. Activate Emscripten and run tinybuild, or set EMCC to emcc.py and PYTHON to its interpreter.\n" +
        (error.stderr || error.message),
    );
  }
}
