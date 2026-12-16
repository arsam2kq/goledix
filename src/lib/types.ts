export type Trend = "up" | "down" | "flat";

export type Quote = {
  key: string;
  label: string;
  short: string;
  unit: "toman" | "usd";
  value: number;
  change: number;
  changePct: number;
  high: number;
  low: number;
  time: string;
  trend: Trend;
};

export type MarketSnapshot = {
  ok: true;
  source: string;
  sourceUrl: string;
  fetchedAt: string;
  quotes: Record<string, Quote>;
};

export type MarketError = {
  ok: false;
  error: string;
  fetchedAt: string;
};

export type Candle = {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
};

export type HistorySeries = {
  id: string;
  label: string;
  unit: "toman" | "usd";
  candles: Candle[];
};

export type HistoryPayload = {
  ok: true;
  source: string;
  range: string;
  fetchedAt: string;
  series: HistorySeries[];
};

export type NewsItem = {
  id: string;
  title: string;
  link: string;
  source: string;
  publishedAt: string | null;
  category: NewsCategory;
  summary: string;
};

export type NewsCategory = "gold" | "currency" | "economy" | "crypto" | "analysis";

export type NewsPayload = {
  ok: true;
  fetchedAt: string;
  items: NewsItem[];
  failedSources: string[];
};
