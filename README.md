<p align="center">
  <img width="35%" src="https://raw.githubusercontent.com/joshbrew/tinybuild/master/catgnome.png" alt="Tinybuild cat gnome mascot" />
</p>

# tinybuild

[![npm version](https://img.shields.io/npm/v/tinybuild.svg)](https://www.npmjs.com/package/tinybuild)
[![npm downloads](https://img.shields.io/npm/dt/tinybuild.svg)](https://www.npmjs.com/package/tinybuild)
![license](https://img.shields.io/npm/l/tinybuild)

<table align="center">
  <tr>
    <td align="center"><img width="100" src="https://raw.githubusercontent.com/joshbrew/tinybuild/master/img/esbuild.svg" alt="esbuild" /><br />Build</td>
    <td align="center"><img width="100" src="https://raw.githubusercontent.com/joshbrew/tinybuild/master/img/nodejs.png" alt="Node.js" /><br />Node.js</td>
    <td align="center"><img width="100" src="https://raw.githubusercontent.com/joshbrew/tinybuild/master/img/http.png" alt="Web server" /><br />Web</td>
    <td align="center"><img width="100" src="https://raw.githubusercontent.com/joshbrew/tinybuild/master/img/desktop.png" alt="Electron and Tauri desktop apps" /><br />Desktop</td>
    <td align="center"><img width="100" src="https://raw.githubusercontent.com/joshbrew/tinybuild/master/img/smartphone.png" alt="Capacitor mobile apps" /><br />Mobile</td>
  </tr>
</table>

> **One config. Web, servers, desktop and mobile.**

Tinybuild puts esbuild, live reload and a Node server behind one commented JavaScript config. Start with a page; grow into workers, WASM, APIs, libraries or native apps when you need them. Bring your own framework and esbuild plugins.

**Node.js 22+** · JavaScript / TypeScript / JSX / CSS · Public TypeScript types

## Jump in

```sh
npm install -D tinybuild
npx tinybuild
```

In an empty folder, this creates missing starter files, builds and starts a local server. Friendly progress messages show output paths, sizes and timings, followed by the live URL. Follow it, edit a file, and see it reload. Existing files are preserved. Use `npx tinybuild dev --open` to open the browser automatically.

Edit `tinybuild.config.js` directly or run `npx tinybuild config` for guided setup. Common settings come first; commented options explain themselves. [Full reference below](#complete-config-reference).

## Pick a use case

Every example includes the **complete commented config** to tweak. [Browse all 44 build configurations →](examples/README.md)

| I want to…                                   | Start here                                                                                                                                                                                                       |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build a page with live reload                | [JavaScript](examples/default/README.md) · [TypeScript](examples/default_ts/README.md)                                                                                                                           |
| Publish a library or use several entry pages | [ESM, CommonJS + types](examples/library/README.md) · [Multiple pages](examples/multi_page/README.md)                                                                                                            |
| Move work off the UI thread                  | [Browser workers](examples/webworkers/README.md) · [Typed workers](examples/worker_types/README.md) · [Worker pool](examples/worker_pool/README.md)                                                              |
| Use worker files, nesting or shared memory   | [Emitted files](examples/worker_files/README.md) · [Nested workers](examples/nested_workers/README.md) · [Shared buffers](examples/sharedarraybuffers/README.md)                                                 |
| Share one HTML file, workers included        | [Portable HTML + assets](examples/html_bundle/README.md)                                                                                                                                                         |
| Run C++ or Rust in the browser or offline    | [C++ WASM + worker](examples/wasm_cpp/README.md) · [Rust WASM + generated types](examples/wasm_rust/README.md)                                                                                                   |
| Package a compiled C++ backend               | [CMake + Tauri sidecar](examples/cpp_sidecar/README.md)                                                                                                                                                          |
| Add a backend                                | [Node API](examples/frontend_backend/README.md) · [Python](examples/python_backend/README.md) · [Node workers](examples/node_worker/README.md)                                                                   |
| Serve a site or connect other services       | [Server only](examples/server_only/README.md) · [SPA](examples/spa/README.md) · [HTTP proxy](examples/api_proxy/README.md) · [WebSocket proxy + SSE](examples/proxy_ws_sse/README.md)                            |
| Ship a web app                               | [Production](examples/production/README.md) · [Gzip](examples/gzip_target/README.md) · [Offline/PWA](examples/pwa/README.md)                                                                                     |
| Own a backend alongside development          | [Tasks + readiness + restarts](examples/task_workspace/README.md)                                                                                                                                                |
| Build desktop apps with bundled backends     | [Electron sidecar](examples/electron_sidecar/README.md) · [Tauri sidecar](examples/tauri_sidecar/README.md) · [Desktop debugging](examples/desktop_debug/README.md)                                              |
| Launch and debug on a phone                  | [Mobile live reload](examples/mobile_debug/README.md) · [Permissions + native profiles](examples/native_profiles/README.md) · [Device lifecycle + remotes](examples/native_lifecycle/README.md)                  |
| Extend the build or include assets           | [Custom plugin](examples/custom_plugin/README.md) · [Remote imports](examples/remote_imports/README.md) · [Asset pipeline](examples/asset_pipeline/README.md) · [Watched copying](examples/asset_copy/README.md) |
| Watch size or automate safely                | [Size reports + limits](examples/build_diagnostics/README.md) · [Saved baselines](examples/build_baseline/README.md) · [Config + agent workflow](examples/config_workflow/README.md)                             |

Copy a shipped starter without installing dependencies:

```sh
npx tinybuild init --list
npx tinybuild init --example worker_types --dir my-app
cd my-app
npm install
npm start
```

From this repository, run `npm ci`, then `npm start` inside an example. Native examples stage without SDKs; launching or packaging needs the target platform's tools. iOS builds require macOS/Xcode.

## Everyday commands

Use `npx tinybuild` followed by:

| Command                                      | What it does                                         |
| -------------------------------------------- | ---------------------------------------------------- |
| `dev --open`                                 | Build, serve, watch and open the browser             |
| `build` / `serve`                            | Build once / serve existing files                    |
| `build --production` / `serve --production`  | Build / serve for deployment, with reload disabled   |
| `config` / `options --search worker`         | Guided editing / explain matching settings           |
| `preview` / `validate --strict`              | Inspect the plan / catch config mistakes             |
| `check --json`                               | Build and check your configured files and local URLs |
| `init --worker src/flow.Worker --typescript` | Add a worker and its type declarations               |
| `desktop=electron` / `desktop=tauri`         | Launch a desktop development app                     |
| `mobile=android --device <id>`               | Install and launch with mobile live reload           |
| `dev --debug` / `doctor --report --json`     | Explain reload decisions / collect a support report  |
| `help`                                       | List commands and options                            |

Overrides such as `--port 8081` win over the file. `--cfgpath app.mjs` selects another config; `.cjs` works too. Use `--envFile .env.local` to load environment settings explicitly. `bundler: false` or `server: false` disables that component.

**Workers:** `import workerURL from "./flow.worker"` works alongside explicit `.worker.js` imports; `.Worker` is supported too. Use `new Worker(workerURL)` or the module's `createWorker()` helper. [Worker modes, TypeScript and portable HTML →](tinybuild/docs/esbuild.md#workers-and-portable-html)

### Coding agents

The [tinybuild skill](skills/tinybuild/SKILL.md) tells agents to prefer a global tinybuild CLI for new JS/TS projects and respect existing build scripts. Copy the whole `skills/tinybuild` folder from this repo into your agent's skills directory. With a global npm install, find the same folder under `tinybuild/skills/tinybuild` inside the directory printed by `npm root -g`.

For Codex, the default path is `~/.codex/skills/tinybuild/SKILL.md`. In a new session, ask for a JS app or mention `$tinybuild` explicitly.

`options`, `preview`, `validate` and `check` offer versioned JSON. `dev --json` streams readiness, build and error events with the actual URL. `init --agentGuide` adds project instructions. [Agent guide →](tinybuild/docs/agents.md)

### JavaScript API

Import `bundle`, `serve` or `packager` from `tinybuild`. They return results/controllers. Await `app.close()` when done. Importing starts no services. [API usage →](tinybuild/docs/tinybuild.md#programmatic-use)

[Builds + workers](tinybuild/docs/esbuild.md) · [Server guide](tinybuild/docs/server.md) · [Configuration + usage](tinybuild/docs/tinybuild.md) · [Native helpers](tinybuild/docs/enhancements.md) · [Testing + platform setup](tinybuild/docs/platform-testing.md)

## Contributing and testing

`npm run check` tests the API, all examples and the installed package. `npm run test:browser` checks browser behavior; `npm run check:release` adds the reload stress test. Native/device checks are opt-in. [Testing instructions →](tinybuild/docs/platform-testing.md)

Feel free to submit issues or PRs

## Complete config reference

Common build and server settings are first. Optional features stay commented until you enable them.

<details>
<summary>Complete tinybuild.config.js</summary>

<!-- tinybuild:config:start -->

```js
/*
 * Run `npx tinybuild` to build your files and start a local web server.
 * Run `npx tinybuild config` for guided editing of common settings.
 * Run `npx tinybuild preview` to see settings without building anything.
 * Run `npx tinybuild validate --strict` to check for misspelled options.
 */

/*
 * Settings without // are used as written, including settings with a false value.
 * Lines starting with // are optional settings; leave them commented to use defaults.
 * Some show a default value; others turn on a feature when you uncomment them.
 * Optional objects, paths and names are examples to adapt to your project.
 * Explanation blocks should stay as comments when you enable a setting.
 * To enable a setting, remove its first // and keep the explanation above it.
 * For a whole object, remove one leading // from every line in that object.
 * Leave its explanation blocks in place.
 * Change an existing setting instead of adding a second copy of the same name.
 * Paths are relative to the folder where you run tinybuild.
 * Command-line settings win over this file: `tinybuild --port 8081`.
 * Use `tinybuild dev --open` to start development and open the browser.
 * Use `tinybuild --envFile .env.local` to load values before reading this config.
 * For deployment: `tinybuild build --production`, then `tinybuild serve --production`.
 * `tinybuild status --url http://localhost:8080/_tinybuild/ready` checks a running server.
 * `tinybuild options --search worker` explains matching settings from this reference.
 * `tinybuild check --json` builds and checks your app for people or automation.
 * `tinybuild init --list` shows ready-to-copy starters; --agentGuide adds agent notes.
 */

/** @type {import('tinybuild').Config} */
const config = {
  /*
   * Build once and stop; leaving this commented keeps development running.
   * Do not enable build and serve at the same time.
   */
  // build: true,

  /* Set true to serve existing files without building or copying them first. */
  // serve: true,

  /* Choose which source files to build and which output formats to create. */
  bundler: {
    /*
     * BUILD: turn your source files into files a browser or Node.js can run.
     * To skip this step, replace this object with bundler: false.
     * For separate builds, use bundler: [{ ...firstBuild }, { ...secondBuild }].
     * Choose any combination of formats. Set bundleBrowser: false for a Node-only app.
     * The file where your app starts. Its imports are included automatically.
     * Use index.ts or index.tsx for TypeScript. Multiple entry files are allowed.
     */
    entryPoints: ["index.js"],

    /* Where the built file goes. Tinybuild adds .js or the chosen format's suffix. */
    outfile: "dist/index",

    /*
     * Use a folder instead of outfile when building several entry files.
     * Remove outfile above before enabling this setting.
     */
    // outdir: "dist",

    /*
     * Build a browser script for an ordinary <script> tag.
     * Each build format also accepts its own esbuild options instead of true.
     */
    bundleBrowser: true,

    /* Set true to build modules for <script type="module"> or import statements. */
    // bundleESM: true,

    /*
     * Set true to create .d.ts files so TypeScript projects know your exported types.
     * Install TypeScript 5.6+, 6.x or 7.x in your project to generate these files.
     * TypeScript entries give the most precise types; JavaScript entries work too.
     */
    // bundleTypes: true,

    /* Set true to build code for Node.js, such as a backend or command-line tool. */
    // bundleNode: true,

    /*
     * Set true to make an HTML file you can open or share without a web server.
     * Includes scripts, styles, workers, WebAssembly and imported file assets.
     * Native staging uses this generated page as its entry page too.
     */
    // bundleHTML: true,

    /* Set true to build a self-running script with .iife.js in multi-format builds. */
    // bundleIIFE: true,

    /* Set true to build CommonJS files for programs that use require(). */
    // bundleCommonJS: true,

    /*
     * Make built code smaller by shortening names, simplifying code and removing spaces.
     * Set false while debugging if you want to read the built code yourself.
     */
    minify: true,

    /*
     * Remove spaces and line breaks without changing names or simplifying expressions.
     * Set minify: false first if you want ONLY this smaller change.
     * minify: true already enables all three individual minify options.
     */
    // minifyWhitespace: true,

    /*
     * true creates extra files that point browser errors back to your source lines.
     * Leave false for smaller output; enable it when you need to debug the source.
     */
    sourcemap: false,

    /*
     * Add esbuild plugins to this list. Import or define each plugin above this config.
     * A plugin with the same name as a built-in plugin replaces that plugin.
     */
    // plugins: [],

    /* false removes Tinybuild's built-in plugins so you can supply your own set. */
    // includeDefaultPlugins: true,

    /*
     * false saves workers as separate files; true embeds their code in browser URLs.
     * The default is true. Portable HTML embeds them even when this is false.
     * Import "./flow.worker" to load flow.worker.js or flow.worker.ts.
     * The .Worker spelling and full filenames such as flow.worker.js work too.
     * A file named flow.worker with no final extension is treated as JavaScript.
     * Create a worker with `tinybuild init --worker src/flow.Worker`.
     * Add --typescript for typed source and a matching URL declaration file.
     * Add --workerRuntime node for a Node worker instead of a browser worker.
     */
    // blobWorkers: true,

    /* Extra build settings just for worker code. */
    // workerBundler: {
    /* Write the worker as a JavaScript module. */
    //   format: "esm",

    /* Remove spaces and line breaks from worker output. */
    //   minifyWhitespace: true,
    // },

    /*
     * Put the browser build's exports on globalThis.MyLibrary.
     * Another script can then use MyLibrary.myExport without importing it.
     */
    // globalThis: "MyLibrary",

    /*
     * Put selected exports directly on globalThis, such as globalThis.myExport.
     * The object key must match one of your entryPoints.
     */
    // globals: {
    //   "index.js": ["myExport"],
    // },

    /* Run a function in the browser after an entry's exports are ready. */
    // init: {
    //   "index.js": (bundle) => console.log(bundle),
    // },

    /*
     * Imported assets use these default loaders; list only the ones you want to change.
     * "file" copies the asset and returns its URL. "text" returns its contents as a string.
     * WGSL shaders and WebAssembly text (.wat/.wast) import as strings by default.
     * Binary .wasm imports return a file URL; portable HTML embeds it for you.
     * To get Uint8Array bytes instead, set ".wasm": "binary" below.
     * WAT text still needs a compiler before WebAssembly can execute it.
     */
    // loader: {
    //   ".svg": "file",
    //   ".xml": "text",
    //   ".txt": "text",
    //   ".html": "text",
    /* Shaders and WebAssembly text import as strings; these are the defaults. */
    //   ".wgsl": "text",
    //   ".wat": "text",
    //   ".wast": "text",
    /* Binary modules import as file URLs. Choose "binary" for Uint8Array bytes. */
    //   ".wasm": "file",
    // },

    /* Shorten variable names. Use with minify: false to choose this step separately. */
    // minifyIdentifiers: true,

    /* Simplify expressions. Use with minify: false to choose this step separately. */
    // minifySyntax: true,

    /*
     * Save maximum-compression gzip copies of built scripts, styles and portable HTML.
     * For example, dist/index.js.gz is a smaller download of dist/index.js.
     * The originals stay available for browsers, local files and native app shells.
     * The Node server sends gzip when supported and useful; no app code changes needed.
     * This adds build time, so enable it when preparing downloads or production output.
     */
    // bundleGzip: true,

    /*
     * Browser workers use classic scripts by default; set "module" for module workers.
     * Leave this unset for Node workers; they use modules. Workers can nest too.
     */
    // workerType: "classic",

    /*
     * Name files loaded at runtime so portable HTML can include them too.
     * In your app: import url from "tinybuild:asset/settings"; then fetch(url).
     */
    // runtimeAssets: {
    //   settings: "assets/settings.json",
    // },

    /*
     * false makes you install missing packages yourself instead of auto-installing.
     * Production and frozen builds always turn auto-installing off.
     */
    // autoInstall: true,

    /* Control imports loaded from web URLs and their downloaded cache. */
    // remoteImports: {
    /* Only use cached files; fail if a new download would be needed. */
    //   frozen: true,

    /* true downloads a fresh copy instead of reusing a cached file. */
    //   refresh: false,

    /* Folder used to save downloaded modules. */
    //   cacheDir: ".tinybuild-cache",

    /* Stop downloads after this many milliseconds (15000 = 15 seconds). */
    //   timeout: 15000,

    /* Reject a download larger than this many bytes (about 5 MB here). */
    //   maxBytes: 5000000,
    // },

    /* Change one output format's settings without changing the other formats. */
    // outputs: {
    /* Browser-only overrides apply to ordinary script output. */
    //   browser: {
    //     target: "es2022",
    //   },
    /* Only the ESM build uses this JavaScript language target. */
    //   esm: {
    //     target: "es2022",
    //   },
    /* Only the Node build leaves this package for Node to load at runtime. */
    //   node: {
    //     external: ["optional-backend"],
    //   },
    /* Settings for CommonJS files loaded with require(). */
    //   commonjs: {
    //     target: "es2022",
    //   },
    /* Settings for self-running browser scripts. */
    //   iife: {
    //     target: "es2022",
    //   },
    // },

    /* Ordinary esbuild options also go here. For example, choose language support. */
    // target: "es2022",

    /*
     * Choose the runtime esbuild should prepare code for: "browser" or "node".
     * bundleNode chooses "node" automatically for its output.
     */
    // platform: "browser",

    /*
     * Node builds normally leave installed packages for Node to load at runtime.
     * Use "bundle" to include package code too, when those packages support it.
     * Native packages with .node files should stay outside a JavaScript bundle.
     */
    // packages: "external",

    /* Replace a name in your code with a value while building. */
    // define: {
    //   APP_NAME: JSON.stringify("My App"),
    // },
  },

  /* Choose how the local or production web server serves your app. */
  server: {
    /*
     * SERVER: serve files and tell the browser when you edit them.
     * To skip serving, replace this object with server: false.
     * false keeps request logs quiet. true prints each path, status and duration as JSON.
     * Query strings and request headers are left out of these logs.
     * Also explain which saved files were grouped and why reload rebuilds or restarts.
     */
    debug: false,

    /* "https" encrypts connections; also set keypath and certpath below. */
    protocol: "http",

    /*
     * "localhost" is for this computer. --lan allows phones and other LAN devices.
     * Add --qr to print a QR code and save an SVG of the reachable URL.
     */
    host: "localhost",

    /*
     * The number after the colon in your URL: http://localhost:8080.
     * 0 picks a free port and keeps it across config reloads in this session.
     */
    port: 8080,

    /* The HTML file shown when someone opens the server URL. */
    startpage: "index.html",

    /*
     * Refresh the page after saved edits finish building. false turns this off.
     * Reload messages share the web server's port at /hotreload.
     * HTML, plain CSS and source saves are grouped into one settled update.
     * Build errors stay visible until the code builds successfully again.
     * Config errors stay visible until the config is repaired too.
     * Changing true to false pauses source watching; config edits can turn it back on.
     * Native liveReload keeps this enabled so edits can reach the app.
     * Edits made during the first build are picked up too.
     */
    hotreload: true,

    /*
     * Override the reload WebSocket scheme for a proxy setup: "ws" or "wss".
     * Usually leave this out; the browser chooses securely from the page URL.
     */
    // socket_protocol: "ws",

    /*
     * Replace changed scripts without refreshing the whole page.
     * Use tinybuild/client/hot to save state and clean up timers or listeners.
     * Set true to enable this; false uses a whole-page refresh.
     */
    // reloadscripts: true,

    /*
     * Wait this many milliseconds after the LAST change before rebuilding.
     * 150 = 0.15 seconds. Higher values group slower multi-file saves together.
     * A build already in progress finishes before the next one starts.
     */
    // delay: 150,

    /*
     * Folder containing files people can request. Files are read fresh.
     * Default: "." during development, "dist" in production.
     * Leave commented to keep that automatic choice in both modes.
     * Example: change this to "public" if that folder contains your served files.
     */
    // root: ".",

    /* Watch folders outside this project too, such as shared source files. */
    // watch: ["../shared"],

    /* Do not reload for edits in these paths. Built output is ignored automatically. */
    // ignore: ["generated"],

    /* Only react to these file extensions. Without this list, all watched types count. */
    // extensions: ["js", "ts", "css", "html", "json"],

    /*
     * Set true to open the browser when the CLI starts, or "/settings" for that page.
     * This opens once at startup, rather than opening another tab after each save.
     */
    // open: true,

    /* Show this file when a requested page cannot be found. */
    // errpage: "404.html",

    /* Add response headers. These allow SharedArrayBuffer in supported browsers. */
    // headers: {
    //   "Cross-Origin-Opener-Policy": "same-origin",
    //   "Cross-Origin-Embedder-Policy": "require-corp",
    // },

    /*
     * Handle a URL yourself. :name captures text into req.params.name.
     * Return true after sending your response to mark the request as handled.
     */
    // routes: {
    /* Map a URL to a file you supply in the project. */
    //   "/page2": "mypage.html",

    /* Give one page its own HTML and response headers. */
    //   "/custom": {
    /* Extra headers for this page only. */
    //     headers: {
    //       "Cache-Control": "no-store",
    //     },
    /* Inline HTML to send instead of reading a file. */
    //     template: "<h1>Hello from a custom page</h1>",
    //   },

    /* File routes can also have their own settings. */
    //   "/file": {
    /* File to read, relative to this project. */
    //     path: "mypage.html",
    /* HTTP status code for this response. */
    //     status: 200,
    //   },

    /* Send one URL to a different site or page. */
    //   "/redirect": {
    //     redirect: "https://example.com",
    //   },

    /* A handler can also be supplied directly as a function. */
    //   "/other": async (req, res) => {
    //     res.end("Handled by the app");
    //     return true;
    //   },

    /* Override the homepage or the page used for missing files. */
    //   "/": "index.html",
    //   "/404": "404.html",

    //   "/hello/:name": {
    //     onrequest: async (req, res) => {
    //       res.end(req.params.name);
    //       return true;
    //     },
    //   },

    /* Capture several named pieces of a URL in the same request. */
    //   "/user/:userId/:action": {
    //     onrequest: (req, res) => {
    //       res.end(`User ${req.params.userId} wants to ${req.params.action}`);
    //       return true;
    //     },
    //   },

    /* Different parameter values can share one file or HTML template. */
    //   "/product/:productId": "product.html",
    //   "/posts/:year/:month/:slug": {
    //     template: "<h1>Blog post</h1>",
    //   },
    // },

    /*
     * If this port is busy during development, try this many following ports.
     * The printed URL always shows the port actually chosen. 0 disables retries.
     * Production always uses the exact configured port so deployments stay predictable.
     * Set 5 to try five following ports; 0 is the default.
     */
    // portRetries: 0,

    /*
     * Use fresh .gz copies when a browser requests compressed downloads.
     * This is true by default. false serves the original files even if .gz files exist.
     * Create these copies with bundler.bundleGzip above.
     */
    // precompressed: true,

    /*
     * Use "sse" if your proxy blocks WebSockets. The default is "ws".
     * SSE uses an ordinary HTTP stream at /hotreload/events.
     */
    // hotreloadTransport: "ws",

    /* Serve extra folders at particular URL prefixes. */
    // staticRoots: {
    //   "/": "public",
    //   "/assets": "assets",
    // },

    /*
     * Set "index.html" for app routes like /settings; your app chooses the page.
     * Missing file URLs and API requests still return 404.
     */
    // spa: "index.html",

    /* Forward matching requests to another server, such as a separate backend. */
    // proxy: {
    //   "/api": {
    /* The backend to contact. */
    //     target: "http://127.0.0.1:7000",

    /* Remove /api first: /api/users becomes /users on the backend. */
    //     stripPrefix: true,

    /* Forward WebSocket connections as well as HTTP requests. */
    //     ws: true,

    /* Stop waiting for the backend after this many milliseconds. */
    //     timeout: 10000,

    /* Maximum request body size in bytes (1048576 = 1 MiB). */
    //     maxBodyBytes: 1048576,
    //   },
    // },

    /*
     * Allow these page origins to connect to reload streams and WebSockets.
     * Include the scheme, hostname and port used by the browser.
     */
    // allowedOrigins: ["http://localhost:8080"],

    /* A URL other tools can request to check whether the server is ready. */
    // readinessPath: "/_tinybuild/ready",

    /*
     * Optionally check a database or another dependency before reporting ready.
     * Return false while unavailable. A thrown error also reports not ready.
     * The readiness URL returns 200 when ready and 503 otherwise.
     * During development, failed builds report not ready until a build succeeds.
     */
    // isReady: async () => true,

    /*
     * Choose browser caching rules for production static files.
     * URL prefixes win over file extensions; "*" is the fallback for other files.
     * Use long-lived caching only where you change the URL when the file changes.
     * These rules do not affect development, APIs or forwarded backend responses.
     */
    // cacheControl: {
    /* Ask the server whether HTML changed before using a stored copy. */
    //   ".html": "no-cache",

    /* Only put versioned or content-named files under this URL prefix. */
    //   "/assets/": "public, max-age=31536000, immutable",

    /* Other static files are checked with the server before reuse. */
    //   "*": "public, max-age=0, must-revalidate",
    // },

    /* Give open connections this many milliseconds to finish when stopping. */
    // shutdownTimeout: 5000,

    /* Limit how long a client may take to send its HTTP request, in milliseconds. */
    // requestTimeout: 30000,

    /*
     * Stop a response that sends nothing for this many milliseconds.
     * A stuck handler gets a 504 response. Active streams keep running.
     * Set 0 if an application intentionally waits indefinitely before responding.
     */
    // responseTimeout: 30000,

    /* Private key file for protocol: "https". */
    // keypath: "server.key",

    /* Certificate file for protocol: "https". */
    // certpath: "server.crt",

    /* Read an encrypted key's password from an environment variable. */
    // passphrase: process.env.TLS_PASSWORD,

    /* Send visitors to another site instead of serving local files. */
    // redirect: "https://example.com",

    /* Redirect code: 302 is temporary; 301 tells clients it is permanent. */
    // redirectStatus: 302,

    /*
     * Connect the Node server's Python relay to a backend on this port.
     * The CLI option mode=python also starts Tinybuild's Python backend.
     * false disables the relay. Set 7000 to connect to a backend on port 7000.
     */
    // python: false,

    /*
     * Give Python-to-browser WebSocket clients a separate listening port.
     * Normally those clients use this web server's port, so this is optional.
     * Use this when your app connects to a dedicated relay URL such as ws://localhost:7001.
     */
    // python_node: 7001,

    /* Use a full Python WebSocket URL instead of the local port above. */
    // pythonUrl: "ws://localhost:7000/",

    /* Check the backend's TLS certificate when connecting to a wss:// URL. */
    // pythonRejectUnauthorized: true,

    /*
     * Generate a service worker during builds to help a hosted app work offline.
     * For one portable HTML file instead, use bundler.bundleHTML.
     * This filename is relative to the served folder (dist by default in production).
     */
    // pwa: "service-worker.js",

    /*
     * Send these response records to your own logger instead of using debug output.
     * A disconnected request reports status 499. Time is measured in milliseconds.
     */
    // onRequest: (record) => console.log(JSON.stringify(record)),

    /* Receive server errors in your own logging function. */
    // onError: (error) => console.error(error),
  },

  /*
   * ELECTRON: example settings for an app with its own desktop browser runtime.
   * Debug launch: `tinybuild desktop=electron --devtools --inspect=9229`.
   */
  // electron: {
  /* stage prepares files; open runs; package/make create distributable apps. */
  //   action: "stage",

  /* Folder for the Electron app shell. Your custom shell is kept. */
  //   directory: "electron",

  /*
   * Use the live server during open; false uses staged files instead.
   * Set true together with action: "open" for saved edits in the app.
   * With false, restart tinybuild to refresh the staged web files.
   */
  //   liveReload: false,

  /*
   * Open browser developer tools in the unpackaged app.
   * Set true to open them automatically; the default is false.
   */
  //   devtools: false,

  /*
   * Restart Electron when its main or preload script changes.
   * true watches the shell's main file and electron_preload.js.
   * Use a list of paths relative to the shell folder for a custom app.
   * Browser file edits still use ordinary hot reload without restarting Electron.
   * This requires action: "open" in development mode.
   * Leave false for stage/package; set true for main/preload relaunches.
   */
  //   watch: false,

  /*
   * Group main/preload edits made close together into one app restart.
   * Milliseconds: 150 = 0.15 seconds.
   */
  //   restartDelay: 150,

  /* Debug Electron's Node process. 0 picks a free debugger port. */
  //   inspect: 0,

  /* Extra arguments when launching Electron. */
  //   args: ["--demo"],

  /* Initial window size, in pixels. */
  //   window: {
  //     width: 1100,
  //     height: 720,
  //   },

  /* Packaged desktop app name. */
  //   name: "MyApp",

  /* Folder for packaged output. */
  //   outdir: "release",

  /* Operating system: win32, linux or darwin (macOS). */
  //   platform: "win32",

  /* Target computer's processor architecture. */
  //   arch: "x64",

  /* Formats Electron Forge creates when action is "make". */
  //   makers: [
  //     {
  //       name: "@electron-forge/maker-zip",
  //     },
  //   ],

  /* Additional Electron Forge settings. */
  //   forge: {},
  // },

  /*
   * TAURI: example settings for a desktop app using the operating system's web view.
   * Debug launch: `tinybuild desktop=tauri`.
   */
  // tauri: {
  /* stage prepares files; dev runs with saved edits; build makes a release. */
  //   action: "stage",

  /* Rust platform target. Omit this to build for your own computer. */
  //   target: "x86_64-pc-windows-msvc",

  /* Installer formats for releases. nsis makes a Windows installer. */
  //   bundles: ["nsis"],

  /* Set true together with action: "dev" to load the live web server. */
  //   liveReload: false,

  /*
   * true keeps Tauri's Rust watcher enabled during dev; false disables it.
   * Tinybuild's web reloading runs separately.
   */
  //   watch: true,

  /* Optional Rust features already declared in your Tauri project. */
  //   features: ["demo"],

  /*
   * Make a debug executable instead of an optimized release executable.
   * Set true for a debug build; dev always uses debug mode.
   */
  //   debug: false,

  /*
   * false keeps installers enabled. true builds only the executable.
   * Remove bundles above before changing this to true.
   */
  //   noBundle: false,
  // },

  /*
   * MOBILE: example settings to prepare, open or run Android/iOS apps using Capacitor.
   * Live reload needs a development server; server.production must be false too.
   * Debug Android: `tinybuild mobile=android --device emulator-5554`.
   * --connection usb, emulator or lan chooses how it reaches your server.
   * Debug iOS: `tinybuild mobile=ios --device <simulator-id>`.
   * Use --connection lan for a physical iOS device.
   */
  // mobile: {
  /* Settings for an Android app. iOS has its own settings below. */
  //   android: {
  /*
   * stage prepares files; add creates the platform project; sync updates it.
   * open opens the SDK project; run builds, installs and launches the app.
   * build compiles the app without launching it.
   */
  //     action: "run",

  /* Device/emulator ID from `tinybuild devices`. */
  //     target: "emulator-5554",

  /* Load the live server to show saved edits in the app. */
  //     liveReload: true,

  /* Connect over USB instead of your local network. */
  //     connection: "usb",

  /* Optional Android product flavor already defined in your Gradle project. */
  //     flavor: "demo",
  //   },

  /*
   * false skips iOS. Use "stage" or an object like android above to enable it.
   * iOS also accepts scheme and configuration; host selects your LAN address.
   */
  //   ios: false,
  // },

  /*
   * Extra files or folders to include when preparing a native app.
   * Use copy below for ordinary web output files.
   */
  // assets: ["assets"],

  /*
   * STATIC FILES: copy images or other files that your code does not import.
   * A folder's contents are copied; for one file, to is the full new filename.
   * Saved edits and deletions are copied again during development.
   */
  // copy: [
  //   {
  /* Folder or file to copy from. */
  //     from: "public",

  /* Destination folder, or exact filename when copying one file. */
  //     to: "dist",

  /* Optional: leave Photoshop source files out of the copied output. */
  //     filter: (path) => !path.endsWith(".psd"),
  //   },
  // ],

  /*
   * REMOTE COMPUTERS: run an existing project through SSH and forward its ports.
   * Set up SSH keys/host aliases and install the project on that computer first.
   * Preview without connecting: `tinybuild --remote mac --dryRun`.
   * Connect: `tinybuild --remote mac`. Source copying and OS installation are separate.
   */
  // remotes: {
  //   mac: {
  /* An SSH host alias, or a user@hostname from your own SSH setup. */
  //     host: "mac-dev",

  /* Project directory on that computer, not on this one. */
  //     directory: "/Users/developer/app",

  /* Use posix for macOS/Linux shells; use windows for PowerShell. */
  //     platform: "posix",

  /* Program and arguments. false only forwards ports without starting a program. */
  //     command: ["npm", "start"],

  /* Forward a local port to a loopback port on that computer. */
  //     forwards: [
  //       {
  /* Port to open on this computer, reachable only through localhost. */
  //         local: 8080,

  /* Port used by the server on the remote computer. */
  //         remote: 8080,
  //       },
  //     ],

  /* SSH connection port. This is separate from the web server's port. */
  //     port: 22,

  /* Optional SSH private-key path. Prefer your SSH agent/config when possible. */
  //     identityFile: "/path/to/your/private-key",

  /* Wait for the forwarded server to become ready before reporting success. */
  //     ready: {
  /* A local forwarded URL to check. */
  //       url: "http://127.0.0.1:8080/_tinybuild/ready",

  /* Maximum startup wait, in milliseconds. */
  //       timeout: 30000,
  //     },
  //   },
  // },

  /*
   * BUILD SIZE: print how many bytes were built and how long each build took.
   * Set true for a total-size summary in addition to normal CLI progress.
   */
  // stats: true,

  /*
   * PROJECT CHECKS: describe what a successful build should produce.
   * Run `tinybuild check` after editing. It builds with dependency installs disabled.
   * URL checks use a temporary local server that closes when the check finishes.
   * Add --stage to prepare configured native targets without running SDKs or devices.
   */
  // checks: {
  /* These files must exist inside the project after building. */
  //   files: ["dist/index.js"],

  /* Request local paths and check their status and optional response text. */
  //   urls: [
  //     {
  /* Path on your temporary server, not a remote website. */
  //       path: "/",

  /* HTTP status expected from that path. 200 means it loaded successfully. */
  //       status: 200,

  /* Optional text that must appear in the response body, up to 2 MiB. */
  //       includes: "<html",
  //     },
  //   ],

  /* Stop a URL check after this many milliseconds. 5000 = 5 seconds. */
  //   timeout: 5000,
  // },

  /*
   * BUDGETS: optional size limits, like a spending limit for your built files.
   * Catch a new import that makes your app unexpectedly large.
   * All sizes are bytes. 1000 bytes is about 1 KB.
   * Totals include every build format, source maps and portable HTML you generate.
   * Leave this section commented out if you do not want size limits.
   */
  // budgets: {
  /* Maximum combined size of generated files before compression. */
  //   totalBytes: 200000,

  /* Maximum size of one entry output file before compression. */
  //   entryBytes: 100000,

  /*
   * Maximum combined size after gzip compression, used for web downloads.
   * This estimates download size; configure compression on your hosting separately.
   */
  //   gzipBytes: 60000,

  /* Maximum combined size after Brotli compression, another download format. */
  //   brotliBytes: 50000,

  /*
   * Allowed size increase compared with a previously saved build.
   * Save that build with `tinybuild baseline`; see diagnostics below.
   */
  //   growthBytes: 1000,

  /* "warn" reports a limit being exceeded; "error" fails the build instead. */
  //   onExceed: "warn",
  // },

  /*
   * DIAGNOSTICS: optional measurements explaining the size of your built app.
   * These make reports and comparisons; budgets above set the limits.
   */
  // diagnostics: {
  /*
   * Measure gzip and Brotli sizes as well as ordinary uncompressed sizes.
   * Set true to include these extra measurements; the default is false.
   */
  //   compression: false,

  /*
   * File containing a previous build's sizes, used to show size changes.
   * Run `tinybuild baseline` to create or deliberately update this file.
   * Commit it so your team compares against the same saved build.
   */
  //   baseline: "tinybuild.baseline.json",

  /*
   * Write an HTML page showing which files and dependencies take up space.
   * Open it in a browser after building to see what made the app large.
   */
  //   report: "dist/report.html",
  // },

  /*
   * TASKS: start other programs with your app and stop them when Tinybuild closes.
   * The examples below need your own api.js, prepare.js or compile-engine.mjs.
   * Enable only the tasks you supply; compiler examples include complete adapters.
   */
  // tasks: {
  //   api: {
  /* Program to run. */
  //     command: "node",

  /* Arguments passed to that program, one item per argument. */
  //     args: ["api.js"],

  /* Folder the program runs in, relative to this project. */
  //     cwd: ".",

  /* Extra environment variables passed to the program. */
  //     env: {
  //       PORT: "7000",
  //     },

  /*
   * "service" stays running; "once" is a development setup step.
   * "build" compiles files before esbuild, including production builds.
   */
  //     mode: "service",

  /* Wait until the program is ready before starting dependent tasks. */
  //     ready: {
  /*
   * This URL must answer successfully. Use stdout: "READY" instead
   * of url if the program prints READY when it can accept work.
   */
  //       url: "http://localhost:7000/ready",

  /* How long to wait for readiness, in milliseconds. */
  //       timeout: 10000,
  //     },

  /*
   * Files/folders to watch, relative to this task's cwd.
   * Services restart on edits; build tasks skip unchanged input contents.
   * Use actual paths rather than glob patterns.
   */
  //     watch: ["api.js"],

  /*
   * Wait this many milliseconds before restarting a service after edits.
   * Build tasks use server.delay to group edits before compiling.
   */
  //     delay: 150,
  //   },
  //   prepare: {
  /* Program used for a setup step. */
  //     command: "node",

  /* Setup script to run. */
  //     args: ["prepare.js"],

  /* Run once and require a successful exit before continuing. */
  //     mode: "once",

  /* Stop a once/build task after this many milliseconds (60000 = one minute). */
  //     timeout: 60000,

  /* Start these tasks first. Stop tasks in the reverse order. */
  //     dependsOn: ["api"],
  //   },
  //   engine: {
  /* Compile before esbuild, both during development and production builds. */
  //     mode: "build",

  /* Run your compiler adapter; CMake, Cargo or emcc keep their own settings. */
  //     command: "node",

  /* Adapter script to run. See the wasm_cpp or wasm_rust example. */
  //     args: ["compile-engine.mjs"],

  /*
   * Files/folders that need a recompile, including headers and build settings.
   * Use actual paths, not glob patterns. JS-only edits can skip this task.
   */
  //     watch: ["native", "compile-engine.mjs"],

  /* Give a first native compile up to three minutes to finish. */
  //     timeout: 180000,

  /*
   * Write compiler output to TINYBUILD_TASK_OUTDIR inside your script.
   * A direct compiler command can use {outdir} in args instead.
   * Map each staged filename to its final path in this project.
   * Tinybuild publishes these files only after the compiler succeeds.
   */
  //     outputs: {
  //       "engine.js": "generated/engine.js",
  //       "engine.wasm": "generated/engine.wasm",
  //     },
  //   },
  // },

  /*
   * NATIVE APPS: share app settings across Electron, Tauri, Android and iOS.
   * "stage" prepares files without running an app or needing a platform SDK.
   * Restart tinybuild after changing native settings or the server's address/port.
   * Ordinary web edits hot reload; main/preload edits use electron.watch below.
   */
  // native: {
  /* Unique app ID, usually your reversed website name plus the app name. */
  //   id: "com.example.app",

  /* App name shown to people. */
  //   name: "My App",

  /* App version; use three numbers separated by dots. */
  //   version: "1.0.0",

  /* App-store build counter. Increase it for each uploaded build. */
  //   buildNumber: 1,

  /* Person or team making the app. */
  //   author: "Example",

  /* Short description included in generated app metadata. */
  //   description: "My app",

  /* Software license included in generated package metadata. */
  //   license: "MIT",

  /* Platforms to prepare. Set a platform to false to skip it. */
  //   targets: {
  //     electron: {
  //       action: "stage",
  //     },
  //     tauri: {
  //       action: "stage",
  //     },
  //     mobile: {
  //       android: "stage",
  //       ios: "stage",
  //     },
  //   },

  /*
   * Add common device features and the permissions they need.
   * The app must still ask the person for permission at runtime.
   */
  //   presets: [
  //     {
  //       name: "camera",
  //       description: "Scan a receipt.",
  //     },
  //     "files",
  //     "notifications",
  //   ],

  /*
   * Extra native packages to install on a particular platform.
   * Secure storage needs a preset with a plugin provider you choose.
   */
  //   plugins: [
  //     {
  //       target: "mobile",
  //       name: "@capacitor/share",
  //       version: "^8.0.0",
  //     },
  //   ],

  /* Extra platform permissions beyond those supplied by presets. */
  //   permissions: {
  /* Android permission names, such as "android.permission.CAMERA". */
  //     android: [],

  /* iOS permission messages, e.g. NSCameraUsageDescription: "Take a photo". */
  //     ios: {},

  /* Tauri capabilities allowed for the app's windows. */
  //     tauri: ["core:default"],
  //   },

  /* Icon files or asset folders for each platform. */
  //   icons: {
  //     electron: "icon.png",
  //     tauri: ["icons/32x32.png"],
  //     mobile: "assets",
  //   },

  /* Load the live web server inside the app to see saved edits quickly. */
  //   devUrl: true,

  /* Your computer's LAN address when another device must reach that server. */
  //   devHost: "192.168.1.2",

  /* Extra environment variables for native build commands. */
  //   env: {
  //     APP_VARIANT: "debug",
  //   },

  /* Additional Capacitor settings merged into the mobile app config. */
  //   capacitor: {
  //     plugins: {},
  //   },

  /* Additional Tauri settings merged into the desktop app config. */
  //   tauri: {
  /*
   * Include a separate backend program in the native distribution.
   * Supply a compiled executable for each OS/CPU you build for.
   * The actual filename adds -<Rust target triple> and .exe on Windows.
   * See examples/tauri_sidecar for building, launching and stopping it.
   */
  //     bundle: {
  //       externalBin: ["binaries/my-backend"],
  //     },
  //   },

  /* Named sets of settings for different builds of the same app. */
  //   profiles: {
  //     debug: {
  //       name: "My App Debug",
  //     },
  //     release: {
  /* Run your signing script after successful packaging. */
  //       signing: {
  /* Fail early if these environment variables are missing. */
  //         requiredEnv: ["SIGNING_ID"],

  /* Program and arguments for your signing step. */
  //         command: ["node", "sign.js"],

  /*
   * Check the finished app's signature. A failed check fails this build.
   * Both scripts receive artifact folders in TINYBUILD_ARTIFACT_DIRS.
   */
  //         verify: ["node", "verify-signature.js"],
  //       },
  //     },
  //   },

  /* Choose one of the profiles above. The CLI can override this with --profile. */
  //   profile: "debug",
  // },

  /* Choose a native profile here, or use `tinybuild --profile release`. */
  // profile: "debug",

  /*
   * DEPLOYMENT: normally Tinybuild builds, serves and watches for edits.
   * Prepare production output: no reload, no package installs, cached URL imports.
   * The server uses dist as its default public folder in this mode.
   * Set true for deployment; false keeps the development behavior.
   */
  // production: true,

  /*
   * Prevent installs and new URL downloads without changing the server mode.
   * Set true to require packages and URL imports to be available already.
   */
  // frozen: true,

  /*
   * Reject unknown config options instead of warning about them.
   * Helps catch typos such as "minfy" instead of "minify".
   * false reports warnings; true makes these mistakes fail the command.
   */
  // strictConfig: true,

  /* Your own app settings go here so config validation knows they are intentional. */
  // metadata: {
  //   applicationSpecific: "value",
  // },

  /*
   * MORE TOOLS: `tinybuild doctor` checks which optional build tools are installed.
   * `tinybuild doctor --report --json` collects selected settings and tool checks to share.
   * `tinybuild analyze` reports sizes. `tinybuild benchmark=5` times five builds.
   * `tinybuild clean --dryRun` lists unchanged generated files it could delete.
   * Remove --dryRun to clean them; edited files and custom native shells are kept.
   * `tinybuild bundle` is another way to request a single build.
   * `tinybuild path=other.config.js` selects another config, as --cfgpath does.
   * `tinybuild start path=server.js` runs and restarts your own Node startup script.
   * `tinybuild mode=python` starts the Python backend alongside your web app.
   * `tinybuild help` lists command-line options. --config accepts JSON overrides.
   * App helpers: tinybuild/client/hot saves state across script replacement;
   * tinybuild/client/workers runs/cancels worker jobs; tinybuild/client/native uses device bridges.
   * Native stage/preview need no SDK; running/compiling native apps needs platform tools.
   */
};

export default config;
```

<!-- tinybuild:config:end -->

</details>
