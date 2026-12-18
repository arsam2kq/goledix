"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowLeft, ArrowUpLeft, Sparkles } from "lucide-react";
import { useMarket } from "@/store/useMarket";
import { fetchHistory } from "@/lib/data-source";
import type { HistoryPayload } from "@/lib/types";
import {
  formatClock,
  formatPercent,
  formatSigned,
  formatToman,
  formatUsd,
} from "@/lib/format";
import { CountUp } from "@/components/ui/CountUp";
import { DataBadge } from "@/components/ui/DataBadge";
import { PointerParallax } from "@/components/ui/PointerParallax";
import { Sparkline } from "@/components/ui/Sparkline";
import { TiltCard } from "@/components/ui/TiltCard";
import { TickerStrip } from "./TickerStrip";

function useGoldTrend() {
  const [closes, setCloses] = useState<number[]>([]);

  useEffect(() => {
    let active = true;
    fetchHistory("geram18", "1m")
      .then((payload: HistoryPayload) => {
        if (!active || !payload.ok) return;
        const series = payload.series.find((item) => item.id === "geram18") ?? payload.series[0];
        if (series) setCloses(series.candles.map((candle) => candle.close));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return closes;
}

function MiniStat({ label, value, pct }: { label: string; value: string; pct: number }) {
  const up = pct >= 0;
  return (
    <div className="flex flex-col gap-1 border-r border-white/8 pr-3 first:border-r-0 first:pr-0">
      <span className="text-[0.74rem] text-platinum/50">{label}</span>
      <span className="num text-[0.9rem] text-soft/90">{value}</span>
      <span className={`num text-[0.72rem] ${up ? "text-emerald-300/85" : "text-rose-300/85"}`}>
        {formatPercent(pct)}
      </span>
    </div>
  );
}

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const snapshot = useMarket((state) => state.snapshot);
  const error = useMarket((state) => state.error);
  const loading = useMarket((state) => state.loading);

  const gold18 = snapshot?.quotes.geram18 ?? null;
  const gold24 = snapshot?.quotes.geram24 ?? null;
  const dollar = snapshot?.quotes.price_dollar_rl ?? null;
  const ounce = snapshot?.quotes.ons ?? null;
  const up = (gold18?.changePct ?? 0) >= 0;
  const trend = useGoldTrend();
  const trendPct =
    trend.length > 1 && trend[0] > 0 ? ((trend[trend.length - 1] - trend[0]) / trend[0]) * 100 : null;
  const dayPos =
    gold18 && gold18.high > gold18.low
      ? Math.min(1, Math.max(0, (gold18.value - gold18.low) / (gold18.high - gold18.low)))
      : 0.5;
  const [flash, setFlash] = useState<"up" | "down" | null>(null);
  const prevPrice = useRef<number | null>(null);

  useEffect(() => {
    if (!gold18) return;
    const prev = prevPrice.current;
    prevPrice.current = gold18.value;
    if (prev !== null && prev !== gold18.value) {
      setFlash(gold18.value > prev ? "up" : "down");
      const timer = window.setTimeout(() => setFlash(null), 950);
      return () => window.clearTimeout(timer);
    }
  }, [gold18]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 1.95, defaults: { ease: "power3.out" } });
      tl.from("[data-hero='chip']", { y: 16, opacity: 0, duration: 0.6 })
        .from(
          "[data-hero='line']",
          { y: 36, opacity: 0, filter: "blur(14px)", duration: 0.95, stagger: 0.12 },
          "-=0.35",
        )
        .from("[data-hero='rule']", { scaleX: 0, transformOrigin: "right center", duration: 0.7 }, "-=0.55")
        .from("[data-hero='copy']", { y: 20, opacity: 0, duration: 0.8 }, "-=0.5")
        .from("[data-hero='cta']", { y: 18, opacity: 0, duration: 0.7 }, "-=0.55")
        .from("[data-hero='meta']", { y: 12, opacity: 0, duration: 0.6 }, "-=0.5")
        .from("[data-hero='card']", { y: 44, opacity: 0, scale: 0.97, duration: 1 }, "-=0.55");
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      id="top"
      className="relative flex min-h-[100svh] scroll-mt-24 flex-col overflow-x-clip pt-24"
    >
      <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(75%_55%_at_88%_18%,rgba(5,6,8,0.86),rgba(5,6,8,0.35)_45%,transparent_72%)]" />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-10 left-1/2 z-[1] h-[420px] w-[620px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(212,175,55,0.12),transparent_75%)] blur-3xl"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-[22%] left-[6%] z-[1] h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(232,205,135,0.2),transparent_70%)] blur-2xl"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute left-[32%] top-[14%] z-[1] h-20 w-20 rounded-full bg-[radial-gradient(circle,rgba(221,225,232,0.16),transparent_70%)] blur-xl"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-[30%] right-[34%] z-[1] h-16 w-16 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.18),transparent_70%)] blur-xl"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute left-5 top-1/2 z-[2] hidden -translate-y-1/2 -rotate-90 whitespace-nowrap text-[0.66rem] tracking-[0.55em] text-platinum/25 xl:block 2xl:hidden"
      >
        XAU / IRT · 999.9
      </span>

      <div className="pointer-events-none absolute inset-0 z-[2] hidden xl:block" aria-hidden>
        <PointerParallax depth={24} className="absolute left-[7%] top-[23%]">
          <div className="glass w-[168px] -rotate-3 rounded-[16px] px-4 py-3">
            <div className="flex items-center gap-2 text-[0.68rem] tracking-[0.18em] text-platinum/50">
              <span className="h-1 w-1 rounded-full bg-gold/80" />
              XAU · OUNCE
            </div>
            <div className="num mt-1.5 text-[0.98rem] font-semibold text-soft/92">
              {ounce ? formatUsd(ounce.value) : "—"}
            </div>
            <div
              className={`num mt-1 text-[0.72rem] ${
                (ounce?.changePct ?? 0) >= 0 ? "text-emerald-300/85" : "text-rose-300/85"
              }`}
            >
              {ounce ? formatPercent(ounce.changePct) : "—"}
            </div>
          </div>
        </PointerParallax>

        <PointerParallax depth={14} className="absolute left-[27%] top-[44%]">
          <div className="glass w-[176px] rotate-2 rounded-[16px] px-4 py-3">
            <div className="flex items-center gap-2 text-[0.68rem] text-platinum/50">
              <span className="h-1 w-1 rounded-full bg-champagne/80" />
              طلای ۲۴ عیار
            </div>
            <div className="num mt-1.5 text-[0.98rem] font-semibold text-soft/92">
              {gold24 ? formatToman(gold24.value) : "—"}
            </div>
            <div
              className={`num mt-1 text-[0.72rem] ${
                (gold24?.changePct ?? 0) >= 0 ? "text-emerald-300/85" : "text-rose-300/85"
              }`}
            >
              {gold24 ? `${formatPercent(gold24.changePct)} تومان امروز` : "—"}
            </div>
          </div>
        </PointerParallax>
      </div>

      <div className="section-shell relative z-10 pt-4">
        <div className="max-w-[680px]">
          <div data-hero="chip" className="mb-6 flex flex-wrap items-center gap-3">
            <span className="chip !border-gold/25 !bg-gold/[0.07] !text-champagne/90">
              <Sparkles className="h-3 w-3" />
              پلتفرم هوشمند فلزات گران‌بها · ۲۰۲۶
            </span>
            <DataBadge snapshot={snapshot} error={error} compact />
          </div>

          <h1 className="display text-[clamp(2.4rem,5.1vw,4.6rem)] font-semibold text-soft text-shadow-deep">
            <span data-hero="line" className="block">طلا،</span>
            <span data-hero="line" className="gold-text block pb-2">به زبانِ داده</span>
          </h1>
          <span
            data-hero="rule"
            className="relative mt-6 block h-px w-44 overflow-hidden bg-gradient-to-l from-gold/80 via-champagne/40 to-transparent"
          >
            <span className="absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-transparent via-white/80 to-transparent [animation:pl-sweep_3.4s_ease-in-out_infinite]" />
          </span>

          <p data-hero="copy" className="mt-6 max-w-[520px] text-pretty text-[1rem] leading-[2.05] text-platinum/66">
            بازار طلا، ارز و فلزات گران‌بها را در یک محیط سه‌بعدیِ زنده تماشا کنید؛ با داده‌های
            واقعی بازار ایران و جهان، تحلیل تکنیکال و ماشین‌حساب دقیق.
          </p>

          <div data-hero="cta" className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#market" className="btn-gold group">
              مشاهده بازار زنده
              <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
            </a>
            <a href="#analytics" className="btn-ghost group">
              تحلیل تکنیکال
              <ArrowUpLeft className="h-4 w-4 opacity-60 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </a>
          </div>

          <div data-hero="meta" className="mt-7 flex flex-wrap items-center gap-5 text-[0.76rem] text-platinum/46">
            <span className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-gold/70" />
              منبع داده: TGJU
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-gold/70" />
              به‌روزرسانی خودکار هر ۳۰ ثانیه
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex-1" aria-hidden />

      <div className="section-shell relative z-10 pb-4">
        <div data-hero="card" className="ms-auto w-full max-w-[400px]">
          <TiltCard intensity={5} className="rounded-[18px]">
          <div className="glass edge-live sheen relative overflow-hidden rounded-[18px] p-5 shadow-[0_40px_90px_-50px_rgba(212,175,55,0.55)] sm:p-6">
            <span className="topline" />
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[0.7rem] text-platinum/55">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold/55" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_12px_2px_rgba(212,175,55,0.6)]" />
                  </span>
                  طلای ۱۸ عیار · هر گرم
                </div>
                <div className="mt-2.5 flex items-baseline gap-2">
                  {gold18 ? (
                    <CountUp
                      value={gold18.value}
                      format={formatToman}
                      className={`price num text-[clamp(1.6rem,3vw,2.15rem)] font-semibold leading-none ${
                        flash === "up" ? "price-flash-up" : flash === "down" ? "price-flash-down" : ""
                      }`}
                    />
                  ) : (
                    <span className="num text-[clamp(1.6rem,3vw,2.15rem)] font-semibold leading-none text-platinum/38">
                      {loading ? "•••" : "—"}
                    </span>
                  )}
                  <span className="text-[0.8rem] text-platinum/55">تومان</span>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.76rem] ${
                      up ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"
                    }`}
                  >
                    {up ? "▲" : "▼"} {gold18 ? formatPercent(gold18.changePct) : "—"}
                  </span>
                  <span className="num text-[0.76rem] text-platinum/50">
                    {gold18 ? formatSigned(gold18.change) : "—"} تومان امروز
                  </span>
                </div>
              </div>

              <div className="hidden shrink-0 flex-col items-end gap-1 text-left sm:flex">
                <span className="text-[0.68rem] tracking-[0.2em] text-platinum/42">XAU / IRT</span>
                <span className="num text-[0.74rem] text-platinum/55">
                  {snapshot ? formatClock(snapshot.fetchedAt) : "—"}
                </span>
                <span className="rounded-full border border-white/8 px-2 py-0.5 text-[0.66rem] text-platinum/50">
                  لحظه‌ای
                </span>
              </div>
            </div>

            <div className="hairline my-4" />

            <div className="grid grid-cols-3 gap-3">
              <MiniStat
                label="۲۴ عیار"
                value={gold24 ? formatToman(gold24.value) : "—"}
                pct={gold24?.changePct ?? 0}
              />
              <MiniStat
                label="دلار"
                value={dollar ? formatToman(dollar.value) : "—"}
                pct={dollar?.changePct ?? 0}
              />
              <MiniStat
                label="انس جهانی"
                value={ounce ? formatUsd(ounce.value) : "—"}
                pct={ounce?.changePct ?? 0}
              />
            </div>

            <div className="mt-4 rounded-[12px] border border-white/6 bg-white/[0.02] px-3.5 pb-2 pt-3">
              <div className="flex items-center justify-between text-[0.7rem] text-platinum/46">
                <span>روند یک‌ماههٔ ۱۸ عیار</span>
                <span
                  className={`num ${
                    (trendPct ?? 0) >= 0 ? "text-emerald-300/85" : "text-rose-300/85"
                  }`}
                >
                  {trendPct !== null ? formatPercent(trendPct) : "—"}
                </span>
              </div>
              <div className="mt-1 h-11 w-full">
                {trend.length > 1 ? (
                  <Sparkline
                    values={trend}
                    width={320}
                    height={44}
                    strokeWidth={1.6}
                    positive={(trendPct ?? 0) >= 0}
                    className="h-full w-full"
                  />
                ) : (
                  <div className="h-full w-full animate-pulse rounded bg-white/[0.03]" />
                )}
              </div>
            </div>

            <div className="mt-4 rounded-[12px] border border-white/6 bg-white/[0.02] px-3.5 py-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[0.74rem] text-platinum/50">سقف / کف امروز</span>
                <span className="num text-[0.7rem] text-platinum/74">
                  {gold18 ? `${formatToman(gold18.high)} / ${formatToman(gold18.low)}` : "—"}
                </span>
              </div>
              {gold18 && gold18.high > gold18.low ? (
                <div
                  dir="ltr"
                  className="relative mt-2 h-1 w-full rounded-full bg-gradient-to-r from-rose-400/25 via-white/10 to-emerald-400/25"
                >
                  <span
                    className="absolute top-1/2 h-2.5 w-2.5 rounded-full border border-champagne/70 bg-champagne shadow-[0_0_10px_2px_rgba(232,205,135,0.5)]"
                    style={{ left: `${dayPos * 100}%`, transform: "translate(-50%, -50%)" }}
                  />
                </div>
              ) : null}
            </div>
          </div>
          </TiltCard>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-24 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-[0.7rem] tracking-[0.28em] text-platinum/42 lg:flex">
        <span>اسکرول کنید</span>
        <span className="relative block h-10 w-px overflow-hidden bg-gradient-to-b from-gold/45 to-transparent">
          <span className="absolute left-1/2 top-0 h-3 w-px bg-champagne shadow-[0_0_10px_2px_rgba(212,175,55,0.5)] [animation:scroll-dot_2.4s_ease-in-out_infinite]" />
        </span>
      </div>

      <TickerStrip />
    </section>
  );
}
