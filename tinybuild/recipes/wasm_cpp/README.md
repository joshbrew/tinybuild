# C++ WASM: separate files or one offline HTML

## Run

```sh
npm install
npm start
```

Follow the printed URL. Stop development with Ctrl+C.

## Try it

Follow the printed URL. Enter `1,2,3,4`: C++ computes **30** in a web worker. The page also displays WGSL and WAT files imported as text.

| Open                     | What runs                                                                    |
| ------------------------ | ---------------------------------------------------------------------------- |
| `/regular`               | `dist/index.js`, a module worker and a separate `.wasm` download             |
| `/dist/index.html`       | A self-contained page containing the JS, CSS, worker and WASM                |
| Download standalone HTML | Save that actual HTML file, disconnect from the network and open it anywhere |

`npm run build` produces both distributions. Keep the whole `dist` folder for the regular app; only `dist/index.html` is needed for the offline app. The portable version embeds its WASM as a data URL and its worker as a blob. This example uses a single-threaded WASM module in a worker, so it does not need shared-memory isolation headers.

The small `prebuilt` files were compiled with Emscripten. Matching source and artifact hashes let you try the demo without an SDK. Changing the C++ source, header or compiler script requires Emscripten. Activate its environment before starting tinybuild; Windows uses the activated SDK's Python compiler directly. You can select it explicitly with `EMCC` set to the full path of `emcc.py` and `PYTHON` set to its Python executable. Setting `EMCC` explicitly always uses the compiler.

Edit `native/engine.cpp` or `native/settings.h`: the build task compiles once for the settled save batch, then esbuild updates both outputs. JS/CSS edits skip native compilation. A compiler failure leaves the previous generated files available and shows a build error until repaired.

`compile.mjs` demonstrates a compiler adapter. It writes to `TINYBUILD_TASK_OUTDIR`; the config's `outputs` map publishes the declared files only after success. Include all headers and build settings in `watch`. The native compiler owns its own flags and incremental build cache.

`.wgsl`, `.wat` and `.wast` are text imports. `.wasm` is a binary file and imports as a URL by default. Use `loader: { ".wasm": "binary" }` for `Uint8Array` bytes, or `"base64"` for an encoded string. WAT source needs compilation before execution. See [Emscripten's SDK](https://emscripten.org/docs/getting_started/downloads.html).

Run `npm run check` to verify the build when needed. The complete `tinybuild.config.js` explains all settings. [Agent guide](node_modules/tinybuild/tinybuild/docs/agents.md).
