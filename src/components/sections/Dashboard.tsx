"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { useMarket } from "@/store/useMarket";
import { fetchHistory } from "@/lib/data-source";
import { formatClock, formatPercent, formatToman, formatUsd, formatValue } from "@/lib/format";
import type { HistoryPayload, Quote } from "@/lib/types";
import { CountUp } from "@/components/ui/CountUp";
import { DataBadge } from "@/components/ui/DataBadge";
import { Sparkline } from "@/components/ui/Sparkline";
import { TiltCard } from "@/components/ui/TiltCard";
import { Spotlight } from "@/components/ui/Spotlight";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionScrim } from "@/components/ui/SectionScrim";

const CARD_KEYS = [
  "geram24",
  "price_dollar_rl",
  "price_eur",
  "rob",
  "nim",
  "gerami",
  "ons",
  "silver",
] as const;

const SPARK_KEYS: Record<string, string> = {
  geram18: "geram18",
  geram24: "geram24",
  price_dollar_rl: "dollar",
  ons: "ons",
};

function useSparklines() {
  const [data, setData] = useState<Record<string, number[]>>({});

  useEffect(() => {
    let active = true;
    fetchHistory("geram18,geram24,dollar,ons", "1m")
      .then((payload: HistoryPayload) => {
        if (!active || !payload.ok) return;
        const map: Record<string, number[]> = {};
        for (const series of payload.series) {
          map[series.id] = series.candles.map((candle) => candle.close);
        }
        setData(map);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return data;
}

function TrendIcon({ trend }: { trend: Quote["trend"] }) {
  if (trend === "up") return <ArrowUpRight className="h-3 w-3" />;
  if (trend === "down") return <ArrowDownRight className="h-3 w-3" />;
  return <Minus className="h-3 w-3" />;
}

function MarketCard({ quote, spark }: { quote: Quote; spark?: number[] }) {
  const up = quote.trend === "up";
  const down = quote.trend === "down";

  return (
    <TiltCard className="h-full" intensity={7}>
      <div className="panel sheen relative flex h-full flex-col justify-between overflow-hidden rounded-[18px] p-5 transition-[border-color,box-shadow,transform] duration-500 hover:-translate-y-1 hover:border-gold/25 hover:shadow-[0_34px_70px_-46px_rgba(212,175,55,0.55)]">
        <Spotlight />
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-[0.78rem] text-platinum/55">{quote.label}</span>
            <span className="text-[0.68rem] tracking-[0.16em] text-platinum/38">
              {quote.unit === "usd" ? "USD" : "TOMAN"}
            </span>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[0.72rem] ${
              up
                ? "bg-emerald-400/10 text-emerald-300"
                : down
                  ? "bg-rose-400/10 text-rose-300"
                  : "bg-white/5 text-platinum/60"
            }`}
          >
            <TrendIcon trend={quote.trend} />
            {formatPercent(quote.changePct)}
          </span>
        </div>

        <div className="mt-5 flex items-baseline gap-1.5">
          <CountUp
            value={quote.value}
            format={(value) => (quote.unit === "usd" ? formatUsd(value) : formatToman(value))}
            className="num text-[1.42rem] font-semibold leading-none text-soft"
          />
          <span className="text-[0.7rem] text-platinum/46">
            {quote.unit === "usd" ? "دلار" : "تومان"}
          </span>
        </div>

        <div className="mt-4 h-12 w-full opacity-80">
          {spark && spark.length > 1 ? (
            <Sparkline values={spark} width={220} height={48} positive={!down} className="h-full w-full" />
          ) : (
            <div className="h-full w-full rounded-lg bg-gradient-to-t from-white/[0.03] to-transparent" />
          )}
        </div>

        <div className="mt-3 flex items-center justify-between text-[0.68rem] text-platinum/42">
          <span className="num">کف {quote.unit === "usd" ? formatUsd(quote.low) : formatToman(quote.low)}</span>
          <span className="num">
            سقف {quote.unit === "usd" ? formatUsd(quote.high) : formatToman(quote.high)}
          </span>
        </div>
      </div>
    </TiltCard>
  );
}

function RangeGauge({ quote }: { quote: Quote }) {
  const span = quote.high - quote.low || 1;
  const position = Math.min(1, Math.max(0, (quote.value - quote.low) / span));
  const angle = -90 + position * 180;

  return (
    <div className="relative flex h-40 items-center justify-center">
      <svg viewBox="0 0 200 110" className="w-full max-w-[240px]">
        <defs>
          <linearGradient id="gauge-track" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#9fb4d8" stopOpacity="0.35" />
            <stop offset="50%" stopColor="#dde1e8" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0.65" />
          </linearGradient>
          <linearGradient id="gauge-fill" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#9fb4d8" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#e8cd87" />
          </linearGradient>
        </defs>
        <path
          d="M20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="url(#gauge-track)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="url(#gauge-fill)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${position * 251} 251`}
          style={{ transition: "stroke-dasharray 1s cubic-bezier(0.22,1,0.36,1)" }}
        />
        <g transform={`rotate(${angle} 100 100)`}>
          <line
            x1="100"
            y1="100"
            x2="100"
            y2="34"
            stroke="#f8f7f2"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="100" cy="100" r="4" fill="#e8cd87" />
        </g>
      </svg>
      <div className="absolute bottom-0 flex w-full items-end justify-between px-1 text-[0.68rem] text-platinum/42">
        <span className="num">{formatToman(quote.low)}</span>
        <span className="text-[0.7rem] text-platinum/55">موقعیت در بازهٔ روز</span>
        <span className="num">{formatToman(quote.high)}</span>
      </div>
    </div>
  );
}

export function Dashboard() {
  const snapshot = useMarket((state) => state.snapshot);
  const error = useMarket((state) => state.error);
  const sparklines = useSparklines();

  const quotes = snapshot?.quotes ?? {};
  const gold18 = quotes.geram18;
  const spark30 = sparklines.geram18;
  const sparkPct =
    spark30 && spark30.length > 1 && spark30[0] > 0
      ? ((spark30[spark30.length - 1] - spark30[0]) / spark30[0]) * 100
      : null;

  const breadth = useMemo(() => {
    const all = Object.values(quotes);
    const up = all.filter((quote) => quote.trend === "up").length;
    const down = all.filter((quote) => quote.trend === "down").length;
    return { up, down, total: all.length };
  }, [quotes]);

  const heat = useMemo(
    () =>
      Object.values(quotes)
        .filter((quote) => Number.isFinite(quote.changePct))
        .sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct))
        .slice(0, 14),
    [quotes],
  );

  return (
    <section id="market" className="relative scroll-mt-24 py-24 lg:py-32">
      <span className="section-edge" aria-hidden />
      <SectionScrim />
      <div className="section-shell relative z-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            index="۰۲"
            eyebrow="داشبورد بازار"
            meta="TGJU · LIVE FEED"
            title={
              <>
                نبض بازار،
                <span className="gold-text"> در یک نگاه</span>
              </>
            }
            description="قیمت‌های لحظه‌ای طلا، سکه و ارز؛ همراه با روند روزانه، سقف و کف معاملات و مقایسهٔ سریع بازارها."
          />
          <Reveal y={20}>
            <div className="flex flex-col items-start gap-2 lg:items-end">
              <DataBadge snapshot={snapshot} error={error} />
              <div className="flex items-center gap-2.5">
                {breadth.total ? (
                  <span className="flex h-1.5 w-28 overflow-hidden rounded-full border border-white/8 bg-white/[0.04]">
                    <span
                      className="h-full bg-gradient-to-l from-emerald-300/80 to-emerald-400/45"
                      style={{ width: `${(breadth.up / breadth.total) * 100}%` }}
                    />
                    <span
                      className="h-full bg-gradient-to-l from-rose-300/80 to-rose-400/45"
                      style={{ width: `${(breadth.down / breadth.total) * 100}%` }}
                    />
                  </span>
                ) : null}
                <span className="text-[0.72rem] text-platinum/46">
                  {snapshot
                    ? `${breadth.up} صعودی · ${breadth.down} نزولی از ${breadth.total}`
                    : "—"}
                </span>
              </div>
            </div>
          </Reveal>
        </div>

        {heat.length ? (
          <Reveal y={30} className="mt-8">
            <div className="panel relative overflow-hidden rounded-[18px] p-4 sm:p-5">
              <span className="topline" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="tag">نقشهٔ حرارتی بازار</span>
                <span className="flex flex-wrap items-center gap-3 text-[0.7rem] text-platinum/40">
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300/80" />
                    صعودی
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-300/80" />
                    نزولی
                  </span>
                  <span>شدت رنگ = اندازهٔ تغییر روزانه</span>
                </span>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                {heat.map((quote, index) => {
                  const up = quote.changePct >= 0;
                  const strength = Math.min(1, Math.abs(quote.changePct) / 2.5);
                  return (
                    <div
                      key={quote.key}
                      className={`relative overflow-hidden rounded-[10px] border border-white/[0.06] px-3 py-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:shadow-[0_12px_26px_-16px_rgba(0,0,0,0.9)] ${
                        index >= 8 ? "hidden sm:block" : ""
                      }`}
                      style={{
                        background: up
                          ? `linear-gradient(180deg, rgba(52,211,153,${(0.04 + strength * 0.14).toFixed(3)}), rgba(52,211,153,0.02))`
                          : `linear-gradient(180deg, rgba(251,113,133,${(0.04 + strength * 0.14).toFixed(3)}), rgba(251,113,133,0.02))`,
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[0.72rem] text-platinum/70">{quote.label}</span>
                        <span
                          className={`num shrink-0 text-[0.7rem] ${up ? "text-emerald-300/90" : "text-rose-300/90"}`}
                        >
                          {formatPercent(quote.changePct)}
                        </span>
                      </div>
                      <div className="num mt-1.5 text-[0.84rem] text-soft/88">
                        {formatValue(quote.value, quote.unit)}
                      </div>
                      <span
                        aria-hidden
                        className="absolute bottom-0 left-0 h-[2px] rounded-full transition-[width] duration-700"
                        style={{
                          width: `${Math.max(10, strength * 100)}%`,
                          background: up
                            ? `rgba(52, 211, 153, ${(0.35 + strength * 0.55).toFixed(2)})`
                            : `rgba(251, 113, 133, ${(0.35 + strength * 0.55).toFixed(2)})`,
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        ) : null}

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <Reveal y={40} className="lg:col-span-2">
            <TiltCard intensity={5} className="h-full">
              <div className="panel edge-live panel-grid relative h-full overflow-hidden rounded-[18px] p-6 sm:p-7">
                <span className="topline" />
                <Spotlight />
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-[0.78rem] text-platinum/55">
                      <span className="h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_12px_2px_rgba(212,175,55,0.55)]" />
                      طلای ۱۸ عیار · بازار تهران
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                      {gold18 ? (
                        <CountUp
                          value={gold18.value}
                          format={formatToman}
                          className="price num text-[clamp(2rem,4.8vw,3.2rem)] font-semibold leading-none"
                        />
                      ) : (
                        <span className="num text-[clamp(2rem,4.8vw,3.2rem)] font-semibold text-platinum/34">
                          — — —
                        </span>
                      )}
                      <span className="text-[0.8rem] text-platinum/50">تومان / گرم</span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-[0.78rem]">
                      <span
                        className={`num inline-flex items-center gap-1 rounded-full px-2.5 py-1 ${
                          (gold18?.changePct ?? 0) >= 0
                            ? "bg-emerald-400/10 text-emerald-300"
                            : "bg-rose-400/10 text-rose-300"
                        }`}
                      >
                        {(gold18?.changePct ?? 0) >= 0 ? "▲" : "▼"}{" "}
                        {gold18 ? formatPercent(gold18.changePct) : "—"} امروز
                      </span>
                      <span className="text-platinum/46">
                        آخرین به‌روزرسانی {snapshot ? formatClock(snapshot.fetchedAt) : "—"}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-6 text-left">
                    <div>
                      <div className="text-[0.7rem] text-platinum/46">سقف روز</div>
                      <div className="num mt-1 text-[0.9rem] text-soft/85">
                        {gold18 ? formatToman(gold18.high) : "—"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[0.7rem] text-platinum/46">کف روز</div>
                      <div className="num mt-1 text-[0.9rem] text-soft/85">
                        {gold18 ? formatToman(gold18.low) : "—"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 h-32 w-full">
                  {sparklines.geram18?.length ? (
                    <Sparkline
                      values={sparklines.geram18}
                      width={640}
                      height={128}
                      strokeWidth={2}
                      className="h-full w-full"
                    />
                  ) : (
                    <div className="h-full w-full animate-pulse rounded-[12px] bg-white/[0.03]" />
                  )}
                </div>

                <div className="mt-2 flex items-center justify-between text-[0.7rem] text-platinum/42">
                  <span className="flex items-center gap-2">
                    روند ۳۰ روز گذشته
                    {sparkPct != null ? (
                      <span
                        className={`num ${
                          sparkPct >= 0 ? "text-emerald-300/85" : "text-rose-300/85"
                        }`}
                      >
                        {formatPercent(sparkPct)}
                      </span>
                    ) : null}
                  </span>
                  <span>منبع: {snapshot?.source ?? "TGJU"}</span>
                </div>
              </div>
            </TiltCard>
          </Reveal>

          <Reveal y={40} delay={0.08}>
            <div className="panel panel-ticks h-full rounded-[18px] p-6">
              <Spotlight />
              <div className="flex items-center justify-between">
                <span className="text-[0.78rem] text-platinum/55">دامنهٔ نوسان امروز</span>
                <span className="chip !px-2 !py-0.5 !text-[0.68rem]">۱۸ عیار</span>
              </div>
              {gold18 ? (
                <RangeGauge quote={gold18} />
              ) : (
                <div className="mt-6 h-40 animate-pulse rounded-[12px] bg-white/[0.03]" />
              )}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-[12px] border border-white/6 bg-white/[0.02] p-3">
                  <div className="text-[0.68rem] text-platinum/46">تغییر روزانه</div>
                  <div className="num mt-1 text-[0.88rem] text-soft/85">
                    {gold18 ? formatToman(gold18.change) : "—"}
                  </div>
                </div>
                <div className="rounded-[12px] border border-white/6 bg-white/[0.02] p-3">
                  <div className="text-[0.68rem] text-platinum/46">مثقال طلا</div>
                  <div className="num mt-1 text-[0.88rem] text-soft/85">
                    {quotes.mesghal ? formatToman(quotes.mesghal.value) : "—"}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CARD_KEYS.map((key, index) => {
            const quote = quotes[key];
            if (!quote) {
              return (
                <div
                  key={key}
                  className="panel flex h-[196px] items-center justify-center rounded-[18px] text-[0.7rem] text-platinum/38"
                >
                  {error ? "داده در دسترس نیست" : "در حال دریافت…"}
                </div>
              );
            }
            return (
              <Reveal key={key} y={34} delay={0.04 * index}>
                <MarketCard quote={quote} spark={sparklines[SPARK_KEYS[key] ?? ""]} />
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
