export type WasmSource =
  string | URL | Response | BufferSource | WebAssembly.Module;
/** URLs use fetch; Node file imports can pass bytes from fs.readFile. */
export function loadWasm(
  source: WasmSource,
  imports?: WebAssembly.Imports,
  options?: { signal?: AbortSignal },
): Promise<WebAssembly.WebAssemblyInstantiatedSource>;
/** Pass options through to an Emscripten ES-module factory; remap its assets. */
export function loadEmscripten<
  T,
  O extends { locateFile?: (name: string, prefix: string) => string },
>(
  factory: (options: O) => T | Promise<T>,
  options?: O & { files?: Record<string, string | URL> },
): T | Promise<T>;
