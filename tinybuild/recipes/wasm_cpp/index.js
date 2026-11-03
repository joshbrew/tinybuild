import { createWorker } from "./task.worker.js";
import shader from "./shader.wgsl";
import wat from "./module.wat";
import "./index.css";
document.body.innerHTML = `<main><h1>C++ → WASM → worker</h1>
<p>Enter numbers. C++ computes their sum of squares in a worker.</p>
<input aria-label="Numbers" value="1,2,3,4"><button>Calculate</button>
<output>Loading…</output><p id="mode"></p>
<p><a href="/regular">Regular app + separate WASM</a> · <a href="/dist/index.html" download="tinybuild-cpp-offline.html">Download standalone HTML</a></p>
<details><summary>WGSL and WAT text imports</summary><pre></pre></details></main>`;
document.querySelector("pre").textContent = shader + "\n\n" + wat;
const worker = createWorker();
worker.onmessage = ({ data }) => {
  document.querySelector("output").textContent =
    data.error || String(data.value);
  document.querySelector("#mode").textContent = data.embedded
    ? "WASM is embedded inside this HTML; no companion files are needed."
    : "WASM is loaded from a separate file in dist/.";
};
worker.onerror = (error) => {
  document.querySelector("output").textContent = error.message;
};
function calculate() {
  const values = document.querySelector("input").value.split(",").map(Number);
  if (
    !values.length ||
    values.length > 10000 ||
    values.some((value) => !Number.isFinite(value))
  ) {
    document.querySelector("output").textContent =
      "Enter up to 10,000 finite numbers, separated by commas.";
    return;
  }
  worker.postMessage(values);
}
document.querySelector("button").onclick = calculate;
addEventListener("pagehide", () => worker.terminate(), { once: true });
calculate();
