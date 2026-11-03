;; WAT is WebAssembly source text. Compile it before executing it.
(module (func (export "double") (param i32) (result i32)
  local.get 0 i32.const 2 i32.mul))
