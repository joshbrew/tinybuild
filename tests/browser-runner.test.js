import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fixture } from "./helpers.js";

const subprocessEnv = { ...process.env };
// Launch independent runners, rather than inheriting this test worker's protocol.
delete subprocessEnv.NODE_TEST_CONTEXT;
const execute = (command, args, options) =>
  promisify(execFile)(command, args, { ...options, env: subprocessEnv });
const packageJSON = JSON.parse(
  await fs.readFile(new URL("../package.json", import.meta.url), "utf8"),
);
const command = packageJSON.scripts["test:browser"].split(" ");
const fileTimeout = Number(
  command.find((arg) => arg.startsWith("--test-timeout="))?.split("=")[1],
);
const browserHelper = new URL("./browser-helpers.js", import.meta.url).href;

test("browser command allows the combined duration of individually bounded scenarios", async (t) => {
  const cwd = await fixture(t, {
    "timing.spec.mjs": `import {browserTest} from ${JSON.stringify(browserHelper)};
import {setTimeout as delay} from 'node:timers/promises';
for(const name of ['first browser check','second browser check'])
  browserTest(name,{timeout:1000},async()=>{await delay(400);});`,
  });
  assert.equal(command[0], "node");
  assert.equal(command.at(-1), "tests/browser.spec.mjs");
  assert.ok(
    fileTimeout >= 120000 && fileTimeout <= 300000,
    "Keep a finite whole-file budget with room for all browser cases",
  );
  // Scale real command budgets down 100x. The previous 60-second whole-file
  // deadline cancels the second case even though each case meets its own limit.
  const args = (timeout) => [
    ...command
      .slice(1, -1)
      .map((arg) =>
        arg.startsWith("--test-timeout=") ? "--test-timeout=" + timeout : arg,
      ),
    "--test-reporter=tap",
    "timing.spec.mjs",
  ];
  await assert.rejects(
    execute(process.execPath, args(600), {
      cwd,
      timeout: 5000,
      windowsHide: true,
    }),
    (error) => {
      assert.equal(error.code, 1);
      assert.match(error.stdout, /test timed out after 600ms/);
      return true;
    },
  );
  const { stdout } = await execute(process.execPath, args(fileTimeout / 100), {
    cwd,
    timeout: 5000,
    windowsHide: true,
  });
  assert.match(stdout, /# pass 2/);
  assert.match(stdout, /# cancelled 0/);
});

test("a stalled browser scenario still fails by name and runs its cleanup", async (t) => {
  const cwd = await fixture(t, {
    "stalled.spec.mjs": `import {browserTest} from ${JSON.stringify(browserHelper)};
import fs from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
browserTest('stalled browser check',{timeout:200},async(t)=>{
  t.after(()=>fs.writeFile('closed','yes'));
  await delay(500,undefined,{signal:t.signal});
});`,
  });
  await assert.rejects(
    execute(
      process.execPath,
      [
        "--test",
        "--test-timeout=" + fileTimeout,
        "--test-reporter=tap",
        "stalled.spec.mjs",
      ],
      { cwd, timeout: 5000, windowsHide: true },
    ),
    (error) => {
      assert.equal(error.code, 1);
      assert.match(error.stdout, /stalled browser check/);
      assert.match(error.stdout, /test timed out after 200ms/);
      return true;
    },
  );
  assert.equal(await fs.readFile(path.join(cwd, "closed"), "utf8"), "yes");
});
