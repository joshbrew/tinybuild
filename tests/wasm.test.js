import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { loadWasm, loadEmscripten } from "../tinybuild/client/wasm.js";
import { bundle } from "../tinybuild/esbuild/bundler.js";
import { fixture } from "./helpers.js";

const bytes = Uint8Array.from([
  0, 97, 115, 109, 1, 0, 0, 0, 1, 7, 1, 96, 2, 127, 127, 1, 127, 3, 2, 1, 0, 7,
  7, 1, 3, 97, 100, 100, 0, 0, 10, 9, 1, 7, 0, 32, 0, 32, 1, 106, 11,
]);

test("WASM helper accepts bytes, sliced views, compiled modules, responses and data URLs", async () => {
  const larger = new Uint8Array(bytes.length + 8);
  larger.set(bytes, 4);
  const module = await WebAssembly.compile(bytes);
  for (const input of [
    bytes,
    bytes.buffer,
    larger.subarray(4, 4 + bytes.length),
    module,
    new Response(bytes, {
      headers: { "content-type": "application/wasm; charset=binary" },
    }),
    new Response(bytes, {
      headers: { "content-type": "application/octet-stream" },
    }),
    "data:application/wasm;base64," + Buffer.from(bytes).toString("base64"),
  ]) {
    const result = await loadWasm(input);
    assert.equal(result.instance.exports.add(20, 22), 42);
    assert.ok(result.module instanceof WebAssembly.Module);
  }
  assert.notEqual(
    (await loadWasm(module)).instance,
    (await loadWasm(module)).instance,
  );
});

test("WASM helper preserves compile/link failures, HTTP errors and aborts", async () => {
  await assert.rejects(
    loadWasm(new Uint8Array([1, 2, 3])),
    WebAssembly.CompileError,
  );
  await assert.rejects(
    loadWasm(new Response("not found", { status: 404 })),
    /404/,
  );
  await assert.rejects(loadWasm("file:///example.wasm"), /fs.readFile/);
  const signal = AbortSignal.abort();
  await assert.rejects(
    loadWasm(
      "data:application/wasm;base64," + Buffer.from(bytes).toString("base64"),
      {},
      { signal },
    ),
    { name: "AbortError" },
  );
  const imported = await WebAssembly.compile(
    Uint8Array.from([
      0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 2, 7, 1, 1, 120, 1, 102,
      0, 0,
    ]),
  );
  await assert.rejects(loadWasm(imported, { x: {} }), WebAssembly.LinkError);
  assert.ok((await loadWasm(imported, { x: { f() {} } })).instance);
});

test("Emscripten helper maps known assets and preserves factory options and custom fallback", async () => {
  const settings = {
    files: { "engine.wasm": new URL("https://example.test/hash.wasm") },
    print: () => {},
    locateFile: (name) => "/fallback/" + name,
  };
  const module = await loadEmscripten(
    async (options) => ({
      wasm: options.locateFile("engine.wasm", "/"),
      data: options.locateFile("data.bin", "/"),
      print: options.print,
    }),
    settings,
  );
  assert.equal(module.wasm, "https://example.test/hash.wasm");
  assert.equal(module.data, "/fallback/data.bin");
  assert.equal(module.print, settings.print);
  assert.equal(
    await loadEmscripten((options) => options.locateFile("other", "/assets/")),
    "/assets/other",
  );
});

test("default WGSL/WAT text and WASM file imports preserve bytes and allow binary overrides", async (t) => {
  const cwd = await fixture(t, {
    "index.js":
      'import shader from "./shader.wgsl";import wat from "./module.wat";import wast from "./module.wast";import wasm from "./module.wasm";console.log(shader,wat,wast,wasm);',
    "shader.wgsl": "@compute @workgroup_size(1) fn main(){}",
    "module.wat": '(module (func (export "add")))',
    "module.wast": '(assert_return (invoke "add") (i32.const 42))',
    "module.wasm": bytes,
  });
  const [result] = await bundle({
    absWorkingDir: cwd,
    entryPoints: ["index.js"],
    outfile: "dist/index",
    autoInstall: false,
  });
  const wasm = Object.keys(result.browser.metafile.outputs).find((name) =>
    name.endsWith(".wasm"),
  );
  const javascript = await fs.readFile(path.join(cwd, "dist/index.js"), "utf8");
  assert.match(javascript, /@compute/);
  assert.match(javascript, /\(module \(func/);
  assert.match(javascript, /assert_return/);
  assert.deepEqual(
    await fs.readFile(path.resolve(cwd, wasm)),
    Buffer.from(bytes),
  );
  for (const [loader, expected] of [
    ["binary", /Uint8Array|__toBinary/],
    ["base64", /AGFzbQE/],
  ]) {
    const [group] = await bundle({
      absWorkingDir: cwd,
      entryPoints: ["index.js"],
      outfile: "dist/" + loader,
      loader: { ".wasm": loader },
      autoInstall: false,
    });
    assert.match(
      await fs.readFile(path.join(cwd, "dist/" + loader + ".js"), "utf8"),
      expected,
    );
    assert.equal(
      Object.keys(group.browser.metafile.outputs).some((name) =>
        name.endsWith(".wasm"),
      ),
      false,
    );
  }
});

test("C++ compiler adapter supports explicit Python paths and the activated Windows SDK", async (t) => {
  const cwd = await fixture(t);
  await fs.cp(
    fileURLToPath(new URL("../examples/wasm_cpp", import.meta.url)),
    cwd,
    {
      recursive: true,
      filter: (file) =>
        !["dist", "generated", ".tinybuild", "node_modules"].includes(
          path.basename(file),
        ),
    },
  );
  await fs.appendFile(
    path.join(cwd, "native/settings.h"),
    "\n// edited header\n",
  );
  const sdk = path.join(cwd, "sdk with spaces");
  const compiler = path.join(sdk, "upstream/emscripten/emcc.py");
  await fs.mkdir(path.dirname(compiler), { recursive: true });
  await fs.writeFile(path.join(sdk, "package.json"), '{"type":"commonjs"}');
  await fs.writeFile(
    compiler,
    `const fs=require('fs');const path=require('path');const args=process.argv.slice(2);const out=args[args.indexOf('-o')+1];fs.writeFileSync(out,'compiled fixture');fs.writeFileSync(path.join(path.dirname(out),'engine.wasm'),'wasm fixture');fs.writeFileSync('compiler-args.json',JSON.stringify(args));`,
  );
  const output = path.join(cwd, "staged files");
  await fs.mkdir(output);
  for (const activated of process.platform === "win32"
    ? [false, true]
    : [false]) {
    const env = {
      ...process.env,
      TINYBUILD_TASK_OUTDIR: output,
      EMSDK: sdk,
      EMSDK_PYTHON: process.execPath,
    };
    delete env.EMCC;
    delete env.PYTHON;
    if (!activated) env.EMCC = compiler;
    await promisify(execFile)(process.execPath, ["compile.mjs"], {
      cwd,
      env,
      windowsHide: true,
    });
    assert.equal(
      await fs.readFile(path.join(output, "engine.mjs"), "utf8"),
      "compiled fixture",
    );
    const args = JSON.parse(
      await fs.readFile(path.join(cwd, "compiler-args.json"), "utf8"),
    );
    assert.ok(
      args.includes('-sEXPORTED_FUNCTIONS=["_sum_squares","_malloc","_free"]'),
    );
    assert.ok(args.includes('-sEXPORTED_RUNTIME_METHODS=["HEAPF32"]'));
  }
});
