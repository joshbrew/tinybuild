/** Load a module from an imported asset URL, a response, or binary bytes. */
export async function loadWasm(source, imports = {}, { signal } = {}) {
  signal?.throwIfAborted();
  if (source instanceof WebAssembly.Module)
    return {
      module: source,
      instance: await WebAssembly.instantiate(source, imports),
    };
  if (typeof source === "string" || source instanceof URL) {
    if (String(source).startsWith("file:"))
      throw new TypeError(
        "Read Node file URLs with fs.readFile and pass the bytes to loadWasm; browser file pages need embedded WASM.",
      );
    source = await fetch(source, { signal });
  }
  if (typeof Response !== "undefined" && source instanceof Response) {
    if (!source.ok)
      throw new Error(
        "WASM request failed: " + source.status + " " + source.statusText,
      );
    if (
      typeof WebAssembly.instantiateStreaming === "function" &&
      (source.headers.get("content-type") || "").trim().toLowerCase() ===
        "application/wasm"
    )
      return WebAssembly.instantiateStreaming(source, imports);
    source = await source.arrayBuffer();
  }
  return WebAssembly.instantiate(source, imports);
}

/** Initialize compiler-generated Emscripten glue with bundled asset locations. */
export function loadEmscripten(
  factory,
  { files = {}, locateFile, ...options } = {},
) {
  return factory({
    ...options,
    locateFile: (name, prefix) =>
      Object.hasOwn(files, name)
        ? String(files[name])
        : locateFile
          ? locateFile(name, prefix)
          : prefix + name,
  });
}
