// One-command GitHub Pages build:
//   1. refreshes the JSON snapshots in public/data from the live sources
//   2. runs `next build` with GITHUB_PAGES=1 so the output is a static export
//      for https://arsam2kq.github.io/goledix/ in the `out/` folder
//
//   npm run build:pages
//
// The /api routes need a Node server, so they are parked outside src/app while
// the static export is built and moved back afterwards (also on failure).
import { spawnSync } from "node:child_process";
import { mkdir, rename, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const apiDir = path.join(root, "src", "app", "api");
const parkedDir = path.join(root, ".pages-build", "api");

function run(label, args, extraEnv = {}) {
  console.log(`\n> ${label}`);
  const result = spawnSync(process.execPath, args, {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, ...extraEnv },
  });
  if (result.status !== 0) {
    throw new Error(`${label} failed with exit code ${result.status ?? "unknown"}`);
  }
}

if (!process.argv.includes("--skip-data")) {
  run("Refreshing data snapshots", [path.join(root, "scripts", "build-data.mjs")]);
} else {
  console.log("\n> Reusing existing public/data snapshots");
}

let parked = false;
try {
  await rm(path.join(root, ".pages-build"), { recursive: true, force: true });
  await mkdir(path.dirname(parkedDir), { recursive: true });
  await rename(apiDir, parkedDir);
  parked = true;
  run(
    "Building static export for GitHub Pages",
    [path.join(root, "node_modules", "next", "dist", "bin", "next"), "build"],
    { GITHUB_PAGES: "1" },
  );
} catch (error) {
  console.error(`\n${error.message}`);
  process.exitCode = 1;
} finally {
  if (parked) {
    await rename(parkedDir, apiDir);
    await rm(path.join(root, ".pages-build"), { recursive: true, force: true });
  }
}

if (!process.exitCode) console.log("\nStatic export is ready in ./out");
