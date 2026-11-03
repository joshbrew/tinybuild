# CMake C++ backend inside a Tauri app

## Run

```sh
npm install
npm start
```

Follow the printed URL. Stop development with Ctrl+C.

## Try it

| Command                    | Result                                                                 |
| -------------------------- | ---------------------------------------------------------------------- |
| `npm start`                | Browser preview and native staging; no compiler required               |
| `npm run native:dev`       | Build the C++ backend with CMake and launch Tauri with web live reload |
| `npm run native:release`   | Build the app and sidecar without an installer                         |
| `npm run native:installer` | Create the platform's installer with its sidecar included              |

Install the Tauri prerequisites plus CMake and a C++17 compiler. On Windows, use Visual Studio's C++ tools and WebView2. `CMAKE` can select the CMake executable. `CMAKE_TOOLCHAIN_FILE` selects an explicitly prepared cross-compilation toolchain; the target's compiler and libraries are still required.

The C++ program in `native/backend.cpp` reads integers on stdin and sends results on stdout. The Rust shell owns that process, validates frontend requests, waits for readiness and closes the backend with the app. The renderer can request calculations, not arbitrary commands. Invalid inputs and backend failures become visible errors.

Save frontend files for hot reload while keeping the backend alive. Restart `native:dev` after editing the C++ backend or Rust shell. CMake reuses `.tinybuild/cpp-build`; ordinary frontend builds stage the shell without downloading SDKs or invoking CMake.

Distribute the complete output folder, including the target-named backend, or an installer containing both. The user's machine needs the runtime libraries required by your C++ toolchain; this example does not claim to statically bundle every platform runtime. Signing must cover the backend as well as the app.

Run `npm run check` to verify the build when needed. The complete `tinybuild.config.js` explains all settings. [Agent guide](node_modules/tinybuild/tinybuild/docs/agents.md).
