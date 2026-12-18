// Builds the JSON snapshots that the static GitHub Pages build serves from
// /data. It reuses the real scraping logic in src/lib/market.ts (Node 26 runs
// the TypeScript file directly), so the snapshots have the same shape as the
// /api responses.
//
//   node scripts/build-data.mjs
//
// Output: public/data/market.json, news.json, history/<series>-<range>.json
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "data");
const historyDir = path.join(outDir, "history");

const { getMarketSnapshot, getHistory, getNews, HISTORY_DEFS, RANGE_DAYS } = await import(
  pathToFileURL(path.join(root, "src", "lib", "market.ts")).href
);

await rm(outDir, { recursive: true, force: true });
await mkdir(historyDir, { recursive: true });

const report = [];
const stamp = new Date().toISOString();

async function save(file, label, loader) {
  try {
    const data = await loader();
    await writeFile(path.join(outDir, file), JSON.stringify(data), "utf8");
    report.push({ ok: true, label, fetchedAt: data?.fetchedAt ?? null });
  } catch (error) {
    report.push({ ok: false, label, error: error?.message ?? String(error) });
  }
}

// 1) Live market quotes
await save("market.json", "market", () => getMarketSnapshot());

// 2) Price history for every series and range the chart can request.
//    A few at a time so TGJU is not hammered.
const jobs = [];
for (const id of Object.keys(HISTORY_DEFS)) {
  for (const range of Object.keys(RANGE_DAYS)) {
    jobs.push({ id, range });
  }
}

const concurrency = 4;
let cursor = 0;
async function worker() {
  while (cursor < jobs.length) {
    const { id, range } = jobs[cursor++];
    await save(`history/${id}-${range}.json`, `history ${id} ${range}`, () =>
      getHistory([id], range),
    );
  }
}
await Promise.all(Array.from({ length: concurrency }, () => worker()));

// 3) Economic news headlines
await save("news.json", "news", () => getNews());

const failed = report.filter((item) => !item.ok);
await writeFile(
  path.join(outDir, "meta.json"),
  JSON.stringify({ generatedAt: stamp, total: report.length, failed: failed.length, report }, null, 2),
  "utf8",
);

for (const item of report) {
  console.log(item.ok ? `ok    ${item.label}` : `FAIL  ${item.label}: ${item.error}`);
}
console.log(`\nSnapshot: ${report.length - failed.length}/${report.length} ok, written to public/data`);
