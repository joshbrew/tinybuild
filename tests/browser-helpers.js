import test from "node:test";

// The command's timeout bounds the whole file. Bound each scenario separately
// so a stuck page reports the scenario's name instead of using the suite budget.
export function browserTest(name, options, callback) {
  if (typeof options === "function") {
    callback = options;
    options = {};
  }
  return test(name, { timeout: 30000, ...options }, callback);
}
