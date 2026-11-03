// Stylesheets are bundled by esbuild, rather than loaded as JavaScript modules.
// This declaration lets TypeScript check `import './style.css'` in app code.
declare module "*.css" {}

// Shader and WebAssembly text files import as source strings.
declare module "*.wgsl" {
  const source: string;
  export default source;
}
declare module "*.wat" {
  const source: string;
  export default source;
}
declare module "*.wast" {
  const source: string;
  export default source;
}
// Binary WASM imports are URLs by default. If you select the "binary" loader,
// change string below to Uint8Array to match your loader choice.
declare module "*.wasm" {
  const url: string;
  export default url;
}

// Add declarations for other file types you import, matching bundler.loader.
// For a loader that returns a URL or text, a declaration can look like this:
// declare module "*.svg" {
//   const value: string;
//   export default value;
// }
