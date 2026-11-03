# WASM and external compilers

Start with [C++ WASM](../../examples/wasm_cpp/README.md), [Rust WASM](../../examples/wasm_rust/README.md) or a [CMake native sidecar](../../examples/cpp_sidecar/README.md). The WASM demos ship small verified compiler outputs so a first run does not need an SDK. Edit their native source after installing the matching compiler.

## Imports

```js
import shader from "./shader.wgsl"; // Source string.
import wat from "./module.wat"; // WebAssembly text, still needing compilation.
import wasmURL from "./engine.wasm"; // Binary file URL by default.
import { loadWasm } from "tinybuild/client/wasm";

loadWasm(wasmURL, { env: {} })
  .then(({ instance }) => console.log(instance.exports))
  .catch(console.error);
```

`loadWasm` accepts URLs, Responses, bytes and compiled modules. It uses streaming when the response has exactly `application/wasm`; otherwise it instantiates the bytes. Compile/link errors remain errors. Its optional third argument accepts an AbortSignal for fetching. In Node, pass `fs.readFile` bytes for local files. Each call creates a fresh instance; state is not silently shared.

`.wgsl`, `.wat` and `.wast` use text loaders. `.wasm` stays binary-safe: choose `loader: { ".wasm": "binary" }` for Uint8Array or `"base64"` for an encoded string. Match TypeScript asset declarations to your chosen loader; the default typed starter describes WASM URLs and shader/WAT strings.

## Compiler-generated glue

For Emscripten factories, `loadEmscripten(factory, { files, ...options })` maps generated filenames to imported asset URLs and forwards the remaining options. `files` takes precedence over a custom `locateFile` fallback. Rust/wasm-bindgen modules keep their generated initializer and type declarations; pass the explicitly imported WASM URL to that initializer.

`bundleHTML: true` embeds imported WASM and worker assets in the HTML variant while retaining regular JS/WASM output alongside it. Test portability by copying only the HTML to another folder and opening it offline. Single-threaded WASM inside a worker does not need shared memory. Pthreads/shared memory need a properly isolated serving environment; one HTML file alone cannot provide HTTP isolation headers. Computed runtime URLs and undeclared companion files remain application responsibilities.

## Build prerequisites

Use `tasks.<name>.mode: "build"` for Emscripten, Cargo, CMake or another compiler. Build tasks finish before esbuild, run for `build`, `check` and development, and share one run across formats, workers and portable HTML. `serve` does not compile. Development services and ordinary `once` setup tasks keep their development-only behavior.

The compiler writes into a temporary folder provided by `TINYBUILD_TASK_OUTDIR`; direct command arguments can use `{outdir}`. An `outputs` map selects staged filenames and their destination project paths. Failed commands or missing outputs preserve previous published files. Native build systems retain their own flags, dependency resolution and incremental caches.

`watch` lists input files/folders, relative to the task's `cwd`: include headers, build scripts and lock/config files. Unchanged inputs skip compilation; missing declared outputs cause a rebuild. With no input list, the task runs each build. Build tasks may depend on other build tasks; development services may depend on completed build tasks. Saved edits use the normal settled build queue, and generated outputs are excluded from that watch loop.

Compilers must be installed explicitly. Native app signing, cross-compilation toolchains and SDK/runtime libraries remain target-specific. `npm run test:cpp` in this repository compiles and exercises the real CMake sidecar without requiring the Tauri SDK.
