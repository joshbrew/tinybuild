import fs from "node:fs/promises";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { pathToFileURL } from "node:url";
const execute = promisify(execFile);
export async function compileSidecar({
  cwd = process.cwd(),
  target = process.env.TAURI_ENV_TARGET_TRIPLE,
  cmake = process.env.CMAKE || "cmake",
  run = execute,
} = {}) {
  if (!target)
    target = /^host: (\S+)$/m.exec(
      (await run("rustc", ["-vV"], { cwd })).stdout,
    )?.[1];
  if (!target || !/^[a-zA-Z0-9_-]+$/.test(target))
    throw new Error("Cannot determine the native target triple");
  const hostArch = { x64: "x86_64", arm64: "aarch64", ia32: "i686" }[
    process.arch
  ];
  const hostOS = { win32: "windows", darwin: "apple", linux: "linux" }[
    process.platform
  ];
  if (
    (!target.startsWith(hostArch + "-") || !target.includes(hostOS)) &&
    !process.env.CMAKE_TOOLCHAIN_FILE
  )
    throw new Error(
      "Cross builds need CMAKE_TOOLCHAIN_FILE for the selected target: " +
        target,
    );
  const build = path.join(cwd, ".tinybuild/cpp-build");
  const args = [
    "-S",
    path.join(cwd, "native"),
    "-B",
    build,
    "-DCMAKE_BUILD_TYPE=Release",
  ];
  if (process.env.CMAKE_TOOLCHAIN_FILE)
    args.push("-DCMAKE_TOOLCHAIN_FILE=" + process.env.CMAKE_TOOLCHAIN_FILE);
  await run(cmake, args, { cwd, windowsHide: true });
  await run(cmake, ["--build", build, "--config", "Release"], {
    cwd,
    windowsHide: true,
  });
  const name =
    "tinybuild-math-backend" + (target.includes("windows") ? ".exe" : "");
  const candidates = [
    path.join(build, "bin/Release", name),
    path.join(build, "bin", name),
  ];
  const source = (
    await Promise.all(
      candidates.map((file) =>
        fs.access(file).then(
          () => file,
          () => undefined,
        ),
      ),
    )
  ).find(Boolean);
  if (!source)
    throw new Error("CMake did not produce the expected backend executable");
  const output = path.join(
    cwd,
    "src-tauri/binaries",
    "tinybuild-math-backend-" +
      target +
      (target.includes("windows") ? ".exe" : ""),
  );
  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.copyFile(source, output);
  return output;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
)
  console.log(await compileSidecar());
