import factory from "./generated/engine.mjs";
import wasmURL from "./generated/engine.wasm";
import { loadEmscripten } from "tinybuild/client/wasm";
const ready = loadEmscripten(factory, { files: { "engine.wasm": wasmURL } });
self.onmessage = async ({ data }) => {
  try {
    const engine = await ready;
    const values = Float32Array.from(data);
    const pointer = engine._malloc(values.byteLength);
    try {
      engine.HEAPF32.set(values, pointer / 4);
      self.postMessage({
        value: engine._sum_squares(pointer, values.length),
        embedded: wasmURL.startsWith("data:"),
      });
    } finally {
      engine._free(pointer);
    }
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
