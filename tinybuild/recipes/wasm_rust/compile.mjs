import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const output = process.env.TINYBUILD_TASK_OUTDIR;
if (!output)
  throw new Error("Run this compiler through tinybuild's build task.");
const hash = createHash("sha256");
for (const file of [
  "native/Cargo.toml",
  "native/Cargo.lock",
  "native/src/lib.rs",
  "compile.mjs",
])
  hash.update((await fs.readFile(file, "utf8")).replaceAll("\r\n", "\n"));
const manifest = JSON.parse(
  await fs.readFile("prebuilt/manifest.json", "utf8"),
);
const names = [
  "engine.js",
  "engine_bg.wasm",
  "engine.d.ts",
  "engine_bg.wasm.d.ts",
];
let matches = hash.digest("hex") === manifest.source;
for (const name of names)
  matches &&=
    createHash("sha256")
      .update(await fs.readFile("prebuilt/" + name))
      .digest("hex") === manifest.files[name];
if (matches && !process.env.WASM_PACK) {
  for (const name of names)
    await fs.copyFile("prebuilt/" + name, path.join(output, name));
} else {
  try {
    await promisify(execFile)(
      process.env.WASM_PACK || "wasm-pack",
      [
        "build",
        "native",
        "--target",
        "web",
        "--out-name",
        "engine",
        "--out-dir",
        output,
        "--release",
      ],
      { windowsHide: true },
    );
  } catch (error) {
    throw new Error(
      "Rust source needs compilation. Install Rust with wasm32-unknown-unknown and wasm-pack, then run tinybuild. WASM_PACK can select the executable.\n" +
        (error.stderr || error.message),
    );
  }
}
