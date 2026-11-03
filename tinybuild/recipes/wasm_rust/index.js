import init, { sum_squares } from "./generated/engine.js";
import wasmURL from "./generated/engine_bg.wasm";
import "./index.css";
async function main() {
  await init({ module_or_path: wasmURL });
  document.body.innerHTML = `<main><h1>Rust + generated JavaScript bindings</h1>
  <p>Rust computes the sum of squares. Its generated .d.ts files describe the JavaScript API.</p>
  <input aria-label="Numbers" value="1,2,3,4"><button>Calculate</button><output></output>
  <p>${wasmURL.startsWith("data:") ? "WASM is embedded inside this HTML." : "WASM is a separate file in dist/."}</p>
  <a href="/regular">Regular app</a> · <a href="/dist/index.html" download="tinybuild-rust-offline.html">Download standalone HTML</a></main>`;
  const calculate = () => {
    const values = document.querySelector("input").value.split(",").map(Number);
    document.querySelector("output").textContent =
      values.length > 10000 || values.some((value) => !Number.isFinite(value))
        ? "Enter up to 10,000 finite numbers."
        : String(sum_squares(Float32Array.from(values)));
  };
  document.querySelector("button").onclick = calculate;
  calculate();
}
main().catch((error) => {
  document.body.textContent = error.message;
});
