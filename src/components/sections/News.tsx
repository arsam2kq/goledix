"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpLeft, Bitcoin, Coins, DollarSign, Globe, LineChart, Newspaper, RefreshCw } from "lucide-react";
import { formatRelative, toPersianDigits } from "@/lib/format";
import type { NewsCategory, NewsItem, NewsPayload } from "@/lib/types";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionScrim } from "@/components/ui/SectionScrim";
import { Spotlight } from "@/components/ui/Spotlight";

const CATEGORIES: Array<{ id: NewsCategory | "all"; label: string }> = [
  { id: "all", label: "همه" },
  { id: "gold", label: "بازار طلا" },
  { id: "currency", label: "بازار ارز" },
  { id: "economy", label: "اقتصاد جهانی" },
  { id: "crypto", label: "رمزارز" },
  { id: "analysis", label: "تحلیل" },
];

const CATEGORY_LABEL: Record<NewsCategory, string> = {
  gold: "بازار طلا",
  currency: "بازار ارز",
  economy: "اقتصاد",
  crypto: "رمزارز",
  analysis: "تحلیل",
};

// Per-category accent used by the editorial cover art.
const CATEGORY_ART: Record<
  NewsCategory,
  { icon: typeof Coins; wash: string; ink: string; edge: string }
> = {
  gold: {
    icon: Coins,
    wash: "rgba(212,175,55,0.24)",
    ink: "rgba(232,205,135,0.5)",
    edge: "rgba(232,205,135,0.4)",
  },
  currency: {
    icon: DollarSign,
    wash: "rgba(167,182,216,0.2)",
    ink: "rgba(167,182,216,0.5)",
    edge: "rgba(167,182,216,0.38)",
  },
  economy: {
    icon: Globe,
    wash: "rgba(221,225,232,0.16)",
    ink: "rgba(221,225,232,0.42)",
    edge: "rgba(221,225,232,0.3)",
  },
  crypto: {
    icon: Bitcoin,
    wash: "rgba(232,205,135,0.16)",
    ink: "rgba(232,205,135,0.42)",
    edge: "rgba(232,205,135,0.3)",
  },
  analysis: {
    icon: LineChart,
    wash: "rgba(212,175,55,0.15)",
    ink: "rgba(212,175,55,0.45)",
    edge: "rgba(212,175,55,0.3)",
  },
};

function CoverArt({ category, featured = false }: { category: NewsCategory; featured?: boolean }) {
  const art = CATEGORY_ART[category];
  const Icon = art.icon;

  return (
    <div
      aria-hidden
      className={`relative overflow-hidden rounded-[12px] border border-white/[0.06] ${
        featured ? "h-28 sm:h-full sm:min-h-[236px]" : "h-16 sm:h-24"
      }`}
    >
      <span className="absolute inset-0" style={{ background: `radial-gradient(120% 110% at 85% 0%, ${art.wash}, transparent 64%)` }} />
      <span className="panel-grid absolute inset-0 opacity-70" />
      <span
        className="absolute inset-x-0 bottom-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${art.edge}, transparent)` }}
      />
      {featured ? (
        <>
          <span
            className="absolute left-1/2 top-1/2 h-[150px] w-[150px] -translate-x-1/2 -translate-y-1/2 rounded-full border sm:h-[196px] sm:w-[196px]"
            style={{ borderColor: art.edge }}
          />
          <span
            className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border opacity-60 sm:h-32 sm:w-32"
            style={{ borderColor: art.edge }}
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <Icon
              className="h-16 w-16 transition-transform duration-700 group-hover:scale-[1.08] sm:h-24 sm:w-24"
              style={{ color: art.ink }}
              strokeWidth={1.3}
            />
          </span>
        </>
      ) : null}
      {featured ? null : (
        <span className="absolute -bottom-6 left-4 transition-transform duration-700 group-hover:-translate-y-1.5 group-hover:scale-[1.06]">
          <Icon className="h-16 w-16 sm:h-20 sm:w-20" style={{ color: art.ink }} strokeWidth={1.4} />
        </span>
      )}
      <span className="absolute right-4 top-4 h-1.5 w-1.5 rounded-full" style={{ background: art.edge }} />
    </div>
  );
}

function NewsCard({ item, featured = false }: { item: NewsItem; featured?: boolean }) {
  if (featured) {
    const art = CATEGORY_ART[item.category];
    return (
      <a
        href={item.link}
        target="_blank"
        rel="noopener noreferrer"
        className="group edge-gold sheen relative flex h-full flex-col overflow-hidden rounded-[20px] border border-gold/20 bg-gradient-to-b from-gold/[0.07] via-white/[0.015] to-transparent p-5 transition-all duration-500 hover:-translate-y-1 hover:border-gold/35 hover:shadow-[0_40px_90px_-45px_rgba(212,175,55,0.55)] sm:flex-row sm:gap-6 sm:p-6"
      >
        <span className="topline" />
        <Spotlight />
        <div className="pointer-events-none absolute inset-x-0 -top-24 h-40 bg-[radial-gradient(60%_100%_at_50%_100%,rgba(212,175,55,0.14),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

        <div className="relative sm:order-2 sm:w-[38%] sm:shrink-0">
          <CoverArt category={item.category} featured />
        </div>

        <div className="relative mt-4 flex flex-1 flex-col justify-between sm:order-1 sm:mt-0">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/[0.1] px-2.5 py-0.5 text-[0.66rem] text-champagne/90">
                <span className="h-1 w-1 rounded-full bg-champagne" />
                تیتر یک
              </span>
              <span
                className="rounded-full border px-2.5 py-0.5 text-[0.68rem]"
                style={{
                  borderColor: art.edge,
                  color: art.ink,
                  background: "rgba(255,255,255,0.03)",
                }}
              >
                {CATEGORY_LABEL[item.category]}
              </span>
              <span className="ms-auto text-[0.68rem] text-platinum/42">
                {formatRelative(item.publishedAt)}
              </span>
            </div>

            <h3 className="mt-4 text-pretty text-[1.2rem] font-medium leading-[2] text-soft/95 transition-colors group-hover:text-soft sm:text-[1.42rem] sm:leading-[1.95]">
              {item.title}
            </h3>

            {item.summary ? (
              <p className="mt-3 line-clamp-3 text-[0.82rem] leading-7 text-platinum/52">
                {item.summary}
              </p>
            ) : null}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-white/8 pt-3">
            <span className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-[0.62rem] text-platinum/55">
                {item.source.trim().charAt(0)}
              </span>
              <span className="text-[0.74rem] text-platinum/50">{item.source}</span>
            </span>
            <span className="flex items-center gap-1 text-[0.74rem] text-champagne/80 transition-all duration-300 group-hover:gap-2">
              خواندن در منبع
              <ArrowUpLeft className="h-3 w-3" />
            </span>
          </div>
        </div>
      </a>
    );
  }

  return (
    <a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      className="group sheen relative flex h-full flex-col justify-between overflow-hidden rounded-[18px] border border-white/[0.06] bg-white/[0.015] p-5 transition-all duration-500 hover:-translate-y-1 hover:border-gold/25 hover:bg-white/[0.035] hover:shadow-[0_30px_70px_-40px_rgba(212,175,55,0.5)]"
    >
      <Spotlight />
      <div className="pointer-events-none absolute inset-x-0 -top-24 h-40 bg-[radial-gradient(60%_100%_at_50%_100%,rgba(212,175,55,0.14),transparent_70%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <CoverArt category={item.category} />

      <div className="relative mt-4">
        <div className="flex items-center justify-between gap-3">
          <span
            className="rounded-full border px-2.5 py-0.5 text-[0.68rem]"
            style={{
              borderColor: CATEGORY_ART[item.category].edge,
              color: CATEGORY_ART[item.category].ink,
              background: "rgba(255,255,255,0.03)",
            }}
          >
            {CATEGORY_LABEL[item.category]}
          </span>
          <span className="text-[0.68rem] text-platinum/42">{formatRelative(item.publishedAt)}</span>
        </div>

        <h3 className="mt-4 text-pretty text-[0.98rem] font-medium leading-[2.05] text-soft/90 transition-colors group-hover:text-soft">
          {item.title}
        </h3>
      </div>

      <div className="relative mt-5 flex items-center justify-between border-t border-white/5 pt-3">
        <span className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-[0.62rem] text-platinum/55">
            {item.source.trim().charAt(0)}
          </span>
          <span className="text-[0.74rem] text-platinum/50">{item.source}</span>
        </span>
        <span className="flex items-center gap-1 text-[0.74rem] text-champagne/74 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          خواندن در منبع
          <ArrowUpLeft className="h-3 w-3" />
        </span>
      </div>
    </a>
  );
}

export function News() {
  const [payload, setPayload] = useState<NewsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<NewsCategory | "all">("all");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/news");
      const data = (await res.json()) as NewsPayload | { ok: false; error: string };
      if (!res.ok || !data.ok) {
        setError("error" in data ? data.error : "دریافت اخبار ناموفق بود");
        setPayload(null);
        return;
      }
      setPayload(data);
    } catch {
      setError("اتصال به منابع خبری برقرار نشد");
      setPayload(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const items = useMemo(() => {
    if (!payload) return [];
    if (category === "all") return payload.items;
    return payload.items.filter((item) => item.category === category);
  }, [category, payload]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: payload?.items.length ?? 0 };
    for (const item of payload?.items ?? []) {
      map[item.category] = (map[item.category] ?? 0) + 1;
    }
    return map;
  }, [payload]);

  return (
    <section id="news" className="relative scroll-mt-24 py-24 lg:py-32">
      <span className="section-edge" aria-hidden />
      <SectionScrim />
      <div className="section-shell relative z-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            index="۰۵"
            eyebrow="اتاق خبر"
            meta="RSS · 4 SOURCES"
            title={
              <>
                خبرهایی که
                <span className="gold-text"> بازار را جابه‌جا </span>
                می‌کنند
              </>
            }
            description="گزیدهٔ اخبار اقتصادی از منابع معتبر فارسی‌زبان؛ دسته‌بندی‌شده و مستقیم از فید رسمی هر رسانه."
          />
          <Reveal y={20}>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-[0.74rem] text-platinum/46">
                <Newspaper className="h-3.5 w-3.5 text-gold/70" />
                {payload ? `${payload.items.length} خبر` : "در حال دریافت"}
              </span>
              <button
                type="button"
                onClick={() => void load()}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-platinum/60 transition-colors hover:text-soft"
                aria-label="بارگذاری مجدد اخبار"
              >
                <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </Reveal>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setCategory(option.id)}
              aria-pressed={category === option.id}
              className={`chip ${category === option.id ? "chip-active" : ""}`}
            >
              {option.label}
              {payload ? (
                <span
                  className={`num text-[0.66rem] ${
                    category === option.id ? "text-champagne/80" : "text-platinum/35"
                  }`}
                >
                  {toPersianDigits(counts[option.id] ?? 0)}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {error ? (
          <div className="mt-8 flex flex-col items-start gap-3 rounded-[18px] border border-amber-400/20 bg-amber-400/[0.05] p-6">
            <p className="text-[0.88rem] text-amber-100/80">{error}</p>
            <p className="text-[0.7rem] leading-6 text-amber-100/45">
              فیدهای خبری در این لحظه پاسخ ندادند. دادهٔ قیمت‌ها مستقل از این بخش دریافت می‌شود.
            </p>
            <button type="button" onClick={() => void load()} className="chip">
              تلاش دوباره
            </button>
          </div>
        ) : null}

        {loading && !payload ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-72 animate-pulse rounded-[18px] border border-white/5 bg-white/[0.02]"
              />
            ))}
          </div>
        ) : null}

        {items.length ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.slice(0, 9).map((item, index) => (
              <Reveal
                key={item.id}
                y={30}
                delay={Math.min(0.3, index * 0.04)}
                className={index === 0 ? "sm:col-span-2" : ""}
              >
                <NewsCard item={item} featured={index === 0} />
              </Reveal>
            ))}
          </div>
        ) : null}

        {payload && !loading && !items.length ? (
          <div className="mt-8 rounded-[18px] border border-white/8 bg-white/[0.02] px-6 py-10 text-center">
            <p className="text-[0.86rem] text-platinum/55">
              در این دسته فعلاً خبر تازه‌ای از منابع منتشر نشده است.
            </p>
            <button type="button" onClick={() => setCategory("all")} className="chip mt-4">
              نمایش همهٔ خبرها
            </button>
          </div>
        ) : null}

        {payload && payload.failedSources.length ? (
          <p className="mt-6 text-[0.72rem] text-platinum/38">
            برخی منابع پاسخ ندادند: {payload.failedSources.join("، ")}
          </p>
        ) : null}
      </div>
    </section>
  );
}
