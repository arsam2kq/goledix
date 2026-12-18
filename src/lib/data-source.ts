import type { HistoryPayload, MarketSnapshot, NewsPayload } from "./types";

// On a normal Node/Vercel deployment the browser talks to the Next API routes
// under /api. On GitHub Pages those routes cannot run, so the build bakes JSON
// snapshots into public/data and the browser reads those files instead.
// NEXT_PUBLIC_DATA_MODE and NEXT_PUBLIC_BASE_PATH are set in next.config.ts.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const USE_STATIC_DATA = process.env.NEXT_PUBLIC_DATA_MODE === "static";

export const publicPath = (path: string) => `${BASE}${path}`;

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const text = await res.text();
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error("INVALID_JSON");
  }
}

export async function fetchMarket(): Promise<MarketSnapshot> {
  if (USE_STATIC_DATA) return getJson<MarketSnapshot>(`${BASE}/data/market.json`);
  return getJson<MarketSnapshot>("/api/market");
}

export async function fetchNews(): Promise<NewsPayload> {
  if (USE_STATIC_DATA) return getJson<NewsPayload>(`${BASE}/data/news.json`);
  return getJson<NewsPayload>("/api/news");
}

export async function fetchHistory(series: string, range: string): Promise<HistoryPayload> {
  if (!USE_STATIC_DATA) {
    return getJson<HistoryPayload>(
      `/api/history?series=${encodeURIComponent(series)}&range=${encodeURIComponent(range)}`,
    );
  }

  const ids = series
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const results = await Promise.allSettled(
    ids.map((id) =>
      getJson<HistoryPayload>(
        `${BASE}/data/history/${encodeURIComponent(id)}-${encodeURIComponent(range)}.json`,
      ),
    ),
  );
  const parts = results
    .filter((result): result is PromiseFulfilledResult<HistoryPayload> => result.status === "fulfilled")
    .map((result) => result.value)
    .filter((payload) => payload.ok && payload.series.length);

  if (!parts.length) throw new Error("NO_HISTORY");

  return {
    ok: true,
    source: parts[0].source,
    range,
    fetchedAt: parts[0].fetchedAt,
    series: parts.flatMap((payload) => payload.series),
  };
}
