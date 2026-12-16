import type {
  Candle,
  HistoryPayload,
  HistorySeries,
  MarketSnapshot,
  NewsCategory,
  NewsItem,
  NewsPayload,
  Quote,
  Trend,
} from "./types";

const TGJU_LIVE = "https://call1.tgju.org/ajax.json";
const TGJU_HISTORY = "https://api.tgju.org/v1/market/indicator/summary-table-data";
const TGJU_HOME = "https://www.tgju.org";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

type RawQuote = {
  p?: string;
  h?: string;
  l?: string;
  d?: string;
  dp?: number | string;
  dt?: string;
  ts?: string;
};

const QUOTE_DEFS: Array<{
  key: string;
  label: string;
  short: string;
  unit: "toman" | "usd";
}> = [
  { key: "geram18", label: "طلای ۱۸ عیار", short: "۱۸ عیار", unit: "toman" },
  { key: "geram24", label: "طلای ۲۴ عیار", short: "۲۴ عیار", unit: "toman" },
  { key: "mesghal", label: "مثقال طلا", short: "مثقال", unit: "toman" },
  { key: "rob", label: "ربع سکه", short: "ربع سکه", unit: "toman" },
  { key: "nim", label: "نیم سکه", short: "نیم سکه", unit: "toman" },
  { key: "gerami", label: "سکه گرمی", short: "سکه گرمی", unit: "toman" },
  { key: "price_dollar_rl", label: "دلار آمریکا", short: "دلار", unit: "toman" },
  { key: "price_eur", label: "یورو", short: "یورو", unit: "toman" },
  { key: "price_gbp", label: "پوند انگلیس", short: "پوند", unit: "toman" },
  { key: "price_aed", label: "درهم امارات", short: "درهم", unit: "toman" },
  { key: "price_try", label: "لیر ترکیه", short: "لیر", unit: "toman" },
  { key: "ons", label: "انس طلا", short: "انس", unit: "usd" },
  { key: "silver", label: "نقره", short: "نقره", unit: "usd" },
  { key: "crypto-bitcoin", label: "بیت‌کوین", short: "بیت‌کوین", unit: "usd" },
];

export const HISTORY_DEFS: Record<
  string,
  { label: string; unit: "toman" | "usd"; tgjuKey: string | null }
> = {
  geram18: { label: "طلای ۱۸ عیار", unit: "toman", tgjuKey: "geram18" },
  geram24: { label: "طلای ۲۴ عیار", unit: "toman", tgjuKey: "geram24" },
  mesghal: { label: "مثقال طلا", unit: "toman", tgjuKey: "mesghal" },
  dollar: { label: "دلار آمریکا", unit: "toman", tgjuKey: "price_dollar_rl" },
  ons: { label: "انس طلا", unit: "usd", tgjuKey: "ons" },
  silver: { label: "نقره", unit: "usd", tgjuKey: "silver" },
  comex: { label: "انس طلا (COMEX)", unit: "usd", tgjuKey: null },
};

export const RANGE_DAYS: Record<string, number> = {
  "1m": 31,
  "3m": 92,
  "6m": 183,
  "1y": 366,
  "5y": 1830,
};

function num(raw: unknown): number {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : 0;
  if (typeof raw !== "string") return 0;
  const cleaned = raw.replace(/,/g, "").replace(/[^\d.\-]/g, "");
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function trendOf(change: number): Trend {
  if (change > 0) return "up";
  if (change < 0) return "down";
  return "flat";
}

function toToman(value: number, unit: "toman" | "usd"): number {
  return unit === "toman" ? value / 10 : value;
}

async function getJson(url: string, timeoutMs = 9000): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json, text/plain, */*" },
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

let liveCache: { at: number; snapshot: MarketSnapshot } | null = null;
const LIVE_TTL = 12_000;

const historyCache = new Map<string, { at: number; candles: Candle[] }>();
const HISTORY_TTL = 8 * 60_000;

function readHistoryCache(key: string): Candle[] | null {
  const hit = historyCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > HISTORY_TTL) {
    historyCache.delete(key);
    return null;
  }
  return hit.candles;
}

function writeHistoryCache(key: string, candles: Candle[]) {
  if (candles.length) historyCache.set(key, { at: Date.now(), candles });
}

export async function getMarketSnapshot(): Promise<MarketSnapshot> {
  if (liveCache && Date.now() - liveCache.at < LIVE_TTL) return liveCache.snapshot;

  const raw = (await getJson(TGJU_LIVE, 12_000)) as { current?: Record<string, RawQuote> };
  const current = raw?.current;
  if (!current) throw new Error("پاسخ نامعتبر از منبع داده");

  const quotes: Record<string, Quote> = {};
  for (const def of QUOTE_DEFS) {
    const item = current[def.key];
    if (!item || item.p == null) continue;
    const value = toToman(num(item.p), def.unit);
    if (!value) continue;
    const change = toToman(num(item.d), def.unit);
    quotes[def.key] = {
      key: def.key,
      label: def.label,
      short: def.short,
      unit: def.unit,
      value,
      change,
      changePct: num(item.dp),
      high: toToman(num(item.h), def.unit) || value,
      low: toToman(num(item.l), def.unit) || value,
      time: item.ts ?? "",
      trend: trendOf(change),
    };
  }

  if (!Object.keys(quotes).length) throw new Error("داده‌ای از منبع دریافت نشد");

  const snapshot: MarketSnapshot = {
    ok: true,
    source: "TGJU",
    sourceUrl: TGJU_HOME,
    fetchedAt: new Date().toISOString(),
    quotes,
  };
  liveCache = { at: Date.now(), snapshot };
  return snapshot;
}

function parseTgjuRow(row: unknown[]): Candle | null {
  const close = num(row[0]);
  if (!close) return null;
  const date = String(row[6] ?? "");
  const iso = date.replace(/\//g, "-");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  return {
    time: iso,
    open: num(row[1]) || close,
    high: num(row[2]) || close,
    low: num(row[3]) || close,
    close,
  };
}

async function tgjuHistory(tgjuKey: string, days: number): Promise<Candle[]> {
  const cacheKey = `tgju:${tgjuKey}:${days}`;
  const cached = readHistoryCache(cacheKey);
  if (cached) return cached;

  const url = `${TGJU_HISTORY}/${tgjuKey}?length=${days}&start=0`;
  const raw = (await getJson(url, 12_000)) as { data?: unknown[][] };
  const rows = Array.isArray(raw?.data) ? raw.data : [];
  const candles: Candle[] = [];
  for (const row of rows) {
    const candle = parseTgjuRow(row);
    if (candle) candles.push(candle);
  }
  const ordered = candles.reverse();
  writeHistoryCache(cacheKey, ordered);
  return ordered;
}

async function comexHistory(range: string): Promise<Candle[]> {
  const cacheKey = `comex:${range}`;
  const cached = readHistoryCache(cacheKey);
  if (cached) return cached;

  const map: Record<string, { range: string; interval: string }> = {
    "1m": { range: "1mo", interval: "1d" },
    "3m": { range: "3mo", interval: "1d" },
    "6m": { range: "6mo", interval: "1d" },
    "1y": { range: "1y", interval: "1d" },
    "5y": { range: "5y", interval: "1wk" },
  };
  const cfg = map[range] ?? map["3m"];
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/GC=F?range=${cfg.range}&interval=${cfg.interval}`;
  const raw = (await getJson(url, 12_000)) as {
    chart?: {
      result?: Array<{
        timestamp?: number[];
        indicators?: { quote?: Array<{ open?: number[]; high?: number[]; low?: number[]; close?: number[] }> };
      }>;
    };
  };
  const result = raw?.chart?.result?.[0];
  const ts = result?.timestamp ?? [];
  const q = result?.indicators?.quote?.[0];
  if (!q?.close) return [];
  const candles: Candle[] = [];
  for (let i = 0; i < ts.length; i += 1) {
    const close = q.close[i];
    if (close == null) continue;
    candles.push({
      time: new Date(ts[i] * 1000).toISOString().slice(0, 10),
      open: q.open?.[i] ?? close,
      high: q.high?.[i] ?? close,
      low: q.low?.[i] ?? close,
      close,
    });
  }
  writeHistoryCache(cacheKey, candles);
  return candles;
}

export async function getHistory(seriesIds: string[], range: string): Promise<HistoryPayload> {
  const days = RANGE_DAYS[range] ?? RANGE_DAYS["3m"];
  const series: HistorySeries[] = [];

  const results = await Promise.allSettled(
    seriesIds.map(async (id) => {
      const def = HISTORY_DEFS[id];
      if (!def) return null;
      const candles = def.tgjuKey
        ? await tgjuHistory(def.tgjuKey, days)
        : await comexHistory(range);
      if (!candles.length) return null;
      const normalized =
        def.unit === "toman"
          ? candles.map((c) => ({
              ...c,
              open: c.open / 10,
              high: c.high / 10,
              low: c.low / 10,
              close: c.close / 10,
            }))
          : candles;
      return { id, label: def.label, unit: def.unit, candles: normalized } satisfies HistorySeries;
    }),
  );

  for (const result of results) {
    if (result.status === "fulfilled" && result.value) series.push(result.value);
  }

  if (!series.length) throw new Error("تاریخچه‌ای برای این بازه در دسترس نیست");

  return {
    ok: true,
    source: series.some((s) => s.id === "comex") ? "TGJU · Yahoo Finance" : "TGJU",
    range,
    fetchedAt: new Date().toISOString(),
    series,
  };
}

const FEEDS = [
  { url: "https://donya-e-eqtesad.com/feeds/", name: "دنیای اقتصاد" },
  { url: "https://www.isna.ir/rss", name: "ایسنا" },
  { url: "https://www.mehrnews.com/rss", name: "مهر" },
  { url: "https://www.khabaronline.ir/rss", name: "خبرآنلاین" },
];

function decodeEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));
}

function stripTags(input: string): string {
  return decodeEntities(input.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function pick(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return match ? stripTags(match[1]) : "";
}

const CATEGORY_RULES: Array<{ category: NewsCategory; words: string[] }> = [
  {
    category: "gold",
    words: ["طلا", "سکه", "شمش", "مثقال", "فلز گران‌بها", "زر", "عیار", "نقره", "جواهر", "مصنوعات"],
  },
  {
    category: "crypto",
    words: ["بیت‌کوین", "بیت کوین", "رمزارز", "کریپتو", "ارز دیجیتال", "تتر", "اتریوم", "بلاکچین"],
  },
  {
    category: "currency",
    words: ["دلار", "یورو", "ارز", "درهم", "پوند", "بازار آزاد", "نرخ ارز", "لیر", "یوان"],
  },
  {
    category: "analysis",
    words: ["تحلیل", "پیش‌بینی", "چشم‌انداز", "گزارش ویژه", "روند بازار", "تکنیکال", "بنیادی"],
  },
  {
    category: "economy",
    words: [
      "بورس", "شاخص", "تورم", "اقتصاد", "فدرال", "بانک مرکزی", "بودجه", "نفت", "جهانی",
      "سهام", "سرمایه‌گذاری", "بازار سرمایه", "مالیات", "صادرات", "واردات", "تجارت",
      "نرخ", "یارانه", "درآمد", "انرژی", "بازار", "گرانی", "بانک", "سرمایه", "نقدینگی",
      "معیشت", "اشتغال", "کالابرگ", "قیمت", "سود", "اعتبار", "وام",
    ],
  },
];

function tokenize(input: string): string[] {
  return input.split(/[^\u0600-\u06FFA-Za-z0-9]+/).filter(Boolean);
}

function matchesWord(text: string, tokens: string[], word: string): boolean {
  if (word.includes(" ")) return text.includes(word);
  if (word.length <= 2) return tokens.includes(word);
  return tokens.some((token) => token === word || token.startsWith(word));
}

function matchCategory(text: string): NewsCategory | null {
  const tokens = tokenize(text);
  for (const rule of CATEGORY_RULES) {
    if (rule.words.some((word) => matchesWord(text, tokens, word))) return rule.category;
  }
  return null;
}

function categorize(title: string, summary: string): { category: NewsCategory; relevant: boolean } {
  const titleCategory = matchCategory(title);
  if (titleCategory) return { category: titleCategory, relevant: true };
  const fallback = matchCategory(`${title} ${summary}`);
  return { category: fallback ?? "economy", relevant: false };
}

type RawNewsItem = NewsItem & { relevant: boolean };

async function fetchFeed(url: string, name: string): Promise<RawNewsItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/rss+xml, application/xml, text/xml, */*" },
      signal: controller.signal,
      next: { revalidate: 300 },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const blocks = xml.match(/<item[\s\S]*?<\/item>/gi) ?? [];
    return blocks.slice(0, 14).flatMap((block, index) => {
      const title = pick(block, "title");
      const link = pick(block, "link") || pick(block, "guid");
      if (!title || !link) return [];
      const summary = pick(block, "description").slice(0, 220);
      const dateRaw = pick(block, "pubDate") || pick(block, "dc:date");
      const parsed = dateRaw ? new Date(dateRaw) : null;
      const { category, relevant } = categorize(title, summary);
      return [
        {
          id: `${name}-${index}-${title.slice(0, 24)}`,
          title,
          link,
          source: name,
          publishedAt: parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString() : null,
          category,
          relevant,
          summary,
        },
      ];
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function getNews(): Promise<NewsPayload> {
  const results = await Promise.allSettled(FEEDS.map((feed) => fetchFeed(feed.url, feed.name)));
  const items: RawNewsItem[] = [];
  const failedSources: string[] = [];

  results.forEach((result, index) => {
    if (result.status === "fulfilled" && result.value.length) items.push(...result.value);
    else failedSources.push(FEEDS[index].name);
  });

  const seen = new Set<string>();
  const unique = items.filter((item) => {
    const fingerprint = item.title.replace(/\s/g, "").slice(0, 40);
    if (seen.has(fingerprint)) return false;
    seen.add(fingerprint);
    return true;
  });

  unique.sort((a, b) => {
    const ta = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const tb = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    return tb - ta;
  });

  if (!unique.length) throw new Error("هیچ منبع خبری پاسخ نداد");

  const relevant = unique.filter((item) => item.relevant);
  const pool = relevant.length >= 6 ? relevant : unique;
  const list: NewsItem[] = pool.slice(0, 24).map((item) => ({
    id: item.id,
    title: item.title,
    link: item.link,
    source: item.source,
    publishedAt: item.publishedAt,
    category: item.category,
    summary: item.summary,
  }));

  return {
    ok: true,
    fetchedAt: new Date().toISOString(),
    items: list,
    failedSources,
  };
}
