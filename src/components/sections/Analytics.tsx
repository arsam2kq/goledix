"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AreaSeries,
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  LineSeries,
  LineStyle,
  createChart,
  type IChartApi,
  type ISeriesApi,
} from "lightweight-charts";
import { Activity, RefreshCw } from "lucide-react";
import { motion } from "framer-motion";
import { formatPercent, formatValue, toPersianDigits } from "@/lib/format";
import type { Candle, HistoryPayload, HistorySeries } from "@/lib/types";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionScrim } from "@/components/ui/SectionScrim";

const SERIES_OPTIONS = [
  { id: "geram18", label: "۱۸ عیار" },
  { id: "geram24", label: "۲۴ عیار" },
  { id: "mesghal", label: "مثقال" },
  { id: "dollar", label: "دلار" },
  { id: "ons", label: "انس جهانی" },
  { id: "comex", label: "COMEX" },
];

const RANGE_OPTIONS = [
  { id: "1m", label: "۱ ماه" },
  { id: "3m", label: "۳ ماه" },
  { id: "6m", label: "۶ ماه" },
  { id: "1y", label: "۱ سال" },
  { id: "5y", label: "۵ سال" },
];

function computeSma(candles: Candle[], period: number): Array<{ time: string; value: number }> {
  const result: Array<{ time: string; value: number }> = [];
  for (let i = period - 1; i < candles.length; i += 1) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j += 1) sum += candles[j].close;
    result.push({ time: candles[i].time, value: sum / period });
  }
  return result;
}

function computeRsi(candles: Candle[], period = 14): number | null {
  if (candles.length < period + 1) return null;
  let gains = 0;
  let losses = 0;
  const slice = candles.slice(-(period + 1));
  for (let i = 1; i < slice.length; i += 1) {
    const diff = slice[i].close - slice[i - 1].close;
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }
  if (losses === 0) return 100;
  const rs = gains / period / (losses / period);
  return 100 - 100 / (1 + rs);
}

function statsOf(series: HistorySeries | undefined) {
  if (!series || series.candles.length < 2) return null;
  const candles = series.candles;
  const first = candles[0].close;
  const last = candles[candles.length - 1].close;
  const highs = candles.map((candle) => candle.high);
  const lows = candles.map((candle) => candle.low);
  const changePct = ((last - first) / first) * 100;
  const returns: number[] = [];
  for (let i = 1; i < candles.length; i += 1) {
    returns.push((candles[i].close - candles[i - 1].close) / candles[i - 1].close);
  }
  const mean = returns.reduce((acc, value) => acc + value, 0) / (returns.length || 1);
  const variance =
    returns.reduce((acc, value) => acc + (value - mean) ** 2, 0) / (returns.length || 1);
  const volatility = Math.sqrt(variance) * Math.sqrt(252) * 100;

  return {
    first,
    last,
    changePct,
    high: Math.max(...highs),
    low: Math.min(...lows),
    volatility,
    rsi: computeRsi(candles),
    sma20: computeSma(candles, 20),
    unit: series.unit,
  };
}

/** Semi-circular RSI instrument: zone arcs, live fill and a needle. */
function RsiGauge({ value }: { value: number | null }) {
  const v = value == null ? 50 : Math.min(100, Math.max(0, value));
  const needle = -90 + (v / 100) * 180;

  const pointAt = (percent: number, radius = 80) => {
    const theta = Math.PI * (1 - percent / 100);
    return [100 + radius * Math.cos(theta), 100 - radius * Math.sin(theta)] as const;
  };
  const arc = (from: number, to: number, radius = 80) => {
    const [x1, y1] = pointAt(from, radius);
    const [x2, y2] = pointAt(to, radius);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} A ${radius} ${radius} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };

  const zones = [
    { from: 0, to: 30, color: "rgba(110,231,183,0.4)" },
    { from: 30, to: 70, color: "rgba(221,225,232,0.18)" },
    { from: 70, to: 100, color: "rgba(232,205,135,0.52)" },
  ];

  return (
    <svg viewBox="0 0 200 122" className="w-full max-w-[232px]" role="img" aria-label="شاخص قدرت نسبی">
      <defs>
        <linearGradient id="rsi-fill" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.7" />
          <stop offset="52%" stopColor="#e8cd87" />
          <stop offset="100%" stopColor="#d4af37" />
        </linearGradient>
      </defs>

      <path
        d={arc(0, 100)}
        fill="none"
        stroke="rgba(221,225,232,0.07)"
        strokeWidth="11"
        strokeLinecap="round"
      />
      {zones.map((zone) => (
        <path
          key={zone.from}
          d={arc(zone.from, zone.to)}
          fill="none"
          stroke={zone.color}
          strokeWidth="11"
        />
      ))}

      <path
        d={arc(0, 100, 64)}
        fill="none"
        stroke="url(#rsi-fill)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeDasharray={`${((v / 100) * 201).toFixed(1)} 201`}
        style={{ transition: "stroke-dasharray 0.7s cubic-bezier(0.22,1,0.36,1)" }}
      />

      {[30, 70].map((tick) => {
        const [x1, y1] = pointAt(tick, 86);
        const [x2, y2] = pointAt(tick, 95);
        return (
          <line
            key={tick}
            x1={x1.toFixed(1)}
            y1={y1.toFixed(1)}
            x2={x2.toFixed(1)}
            y2={y2.toFixed(1)}
            stroke="rgba(248,247,242,0.3)"
            strokeWidth="1.2"
          />
        );
      })}

      <g transform={`rotate(${needle.toFixed(1)} 100 100)`}>
        <line x1="100" y1="100" x2="100" y2="46" stroke="#f8f7f2" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      <circle cx="100" cy="100" r="4.5" fill="#e8cd87" stroke="#050608" strokeWidth="1.4" />

      <text
        x="36"
        y="116"
        textAnchor="middle"
        fontSize="9.5"
        fill="rgba(110,231,183,0.6)"
        className="hidden sm:block"
      >
        اشباع فروش
      </text>
      <text
        x="164"
        y="116"
        textAnchor="middle"
        fontSize="9.5"
        fill="rgba(232,205,135,0.7)"
        className="hidden sm:block"
      >
        اشباع خرید
      </text>
    </svg>
  );
}

export function Analytics() {
  const [seriesId, setSeriesId] = useState("geram18");
  const [range, setRange] = useState("3m");
  const [mode, setMode] = useState<"area" | "candles">("area");
  const [showSma, setShowSma] = useState(true);
  const [compareId, setCompareId] = useState<string | null>(null);
  const [comparePayload, setComparePayload] = useState<HistoryPayload | null>(null);
  const [payload, setPayload] = useState<HistoryPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const mainSeriesRef = useRef<ISeriesApi<"Area"> | ISeriesApi<"Candlestick"> | null>(null);
  const smaSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);
  const compareSeriesRef = useRef<ISeriesApi<"Line"> | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/history?series=${seriesId}&range=${range}`);
      const data = (await res.json()) as HistoryPayload | { ok: false; error: string };
      if (!res.ok || !data.ok) {
        setError("error" in data ? data.error : "دریافت تاریخچه ناموفق بود");
        setPayload(null);
        return;
      }
      setPayload(data);
    } catch {
      setError("اتصال به سرور داده برقرار نشد");
      setPayload(null);
    } finally {
      setLoading(false);
    }
  }, [range, seriesId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!compareId) {
      setComparePayload(null);
      return;
    }
    let active = true;
    fetch(`/api/history?series=${compareId}&range=${range}`)
      .then((res) => res.json())
      .then((data: HistoryPayload | { ok: false }) => {
        if (active && data.ok) setComparePayload(data as HistoryPayload);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [compareId, range]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.innerHTML = "";

    const chart = createChart(container, {
      width: container.clientWidth,
      height: container.clientHeight,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "rgba(221,225,232,0.5)",
        fontFamily: "'Vazirmatn Variable', system-ui, sans-serif",
        fontSize: 11,
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.035)", style: LineStyle.Dotted },
        horzLines: { color: "rgba(255,255,255,0.045)", style: LineStyle.Dotted },
      },
      rightPriceScale: {
        borderColor: "rgba(255,255,255,0.06)",
        scaleMargins: { top: 0.12, bottom: 0.08 },
      },
      timeScale: {
        borderColor: "rgba(255,255,255,0.06)",
        timeVisible: false,
        rightOffset: 4,
        barSpacing: 8,
        minBarSpacing: 2,
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: "rgba(232,205,135,0.45)",
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: "#1a1a12",
        },
        horzLine: {
          color: "rgba(232,205,135,0.35)",
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: "#1a1a12",
        },
      },
      localization: {
        locale: "fa-IR",
      },
      handleScale: { axisPressedMouseMove: true },
    });

    chartRef.current = chart;

    const observer = new ResizeObserver(() => {
      if (!containerRef.current) return;
      chart.applyOptions({
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight,
      });
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      chart.remove();
      if (container) container.innerHTML = "";
      chartRef.current = null;
      mainSeriesRef.current = null;
      smaSeriesRef.current = null;
    };
  }, []);

  const activeSeries = payload?.series?.[0];
  const stats = useMemo(() => statsOf(activeSeries), [activeSeries]);

  const compareSeries = comparePayload?.series?.[0] ?? null;
  const compareStats = useMemo(() => statsOf(compareSeries ?? undefined), [compareSeries]);
  const rangePos = stats
    ? Math.min(1, Math.max(0, (stats.last - stats.low) / (stats.high - stats.low || 1)))
    : 0;
  const lastSma = stats?.sma20.length ? stats.sma20[stats.sma20.length - 1].value : null;

  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;

    if (mainSeriesRef.current) {
      chart.removeSeries(mainSeriesRef.current);
      mainSeriesRef.current = null;
    }
    if (smaSeriesRef.current) {
      chart.removeSeries(smaSeriesRef.current);
      smaSeriesRef.current = null;
    }
    if (compareSeriesRef.current) {
      chart.removeSeries(compareSeriesRef.current);
      compareSeriesRef.current = null;
    }

    if (!activeSeries?.candles.length) return;

    if (mode === "area") {
      const series = chart.addSeries(AreaSeries, {
        lineColor: "#e8cd87",
        topColor: "rgba(212,175,55,0.28)",
        bottomColor: "rgba(212,175,55,0.01)",
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: true,
        crosshairMarkerRadius: 4,
        crosshairMarkerBorderColor: "#050608",
        crosshairMarkerBackgroundColor: "#e8cd87",
      });
      series.setData(activeSeries.candles.map((candle) => ({ time: candle.time, value: candle.close })));
      mainSeriesRef.current = series;
    } else {
      const series = chart.addSeries(CandlestickSeries, {
        upColor: "#e8cd87",
        downColor: "#8fa4c9",
        borderUpColor: "rgba(232,205,135,0.9)",
        borderDownColor: "rgba(143,164,201,0.9)",
        wickUpColor: "rgba(232,205,135,0.6)",
        wickDownColor: "rgba(143,164,201,0.6)",
        priceLineVisible: false,
      });
      series.setData(
        activeSeries.candles.map((candle) => ({
          time: candle.time,
          open: candle.open,
          high: candle.high,
          low: candle.low,
          close: candle.close,
        })),
      );
      mainSeriesRef.current = series;
    }

    if (showSma && stats?.sma20.length) {
      const smaSeries = chart.addSeries(LineSeries, {
        color: "rgba(221,225,232,0.55)",
        lineWidth: 1,
        priceLineVisible: false,
        lastValueVisible: false,
        crosshairMarkerVisible: false,
      });
      smaSeries.setData(stats.sma20);
      smaSeriesRef.current = smaSeries;
    }

    // Relative-performance overlay: the comparison asset is re-based to the
    // primary series' first close so both lines share one price axis.
    if (compareSeries && compareSeries.id !== activeSeries.id && compareSeries.candles.length > 1) {
      const closeByTime = new Map(compareSeries.candles.map((candle) => [candle.time, candle.close]));
      const firstCompare = compareSeries.candles[0].close;
      const firstPrimary = activeSeries.candles[0].close;
      const mapped = activeSeries.candles
        .filter((candle) => closeByTime.has(candle.time))
        .map((candle) => ({
          time: candle.time,
          value: firstPrimary * (1 + (closeByTime.get(candle.time)! - firstCompare) / firstCompare),
        }));
      if (mapped.length > 1) {
        const compareLine = chart.addSeries(LineSeries, {
          color: "#a7b6d8",
          lineWidth: 1,
          lineStyle: LineStyle.Dashed,
          priceLineVisible: false,
          lastValueVisible: false,
          crosshairMarkerVisible: false,
        });
        compareLine.setData(mapped);
        compareSeriesRef.current = compareLine;
      }
    }

    chart.timeScale().fitContent();
  }, [activeSeries, compareSeries, mode, showSma, stats]);

  const unit = activeSeries?.unit ?? "toman";

  return (
    <section id="analytics" className="relative scroll-mt-24 py-24 lg:py-32">
      <span className="section-edge" aria-hidden />
      <SectionScrim />
      <div className="section-shell relative z-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            index="۰۳"
            eyebrow="تحلیل تکنیکال"
            meta="LIGHTWEIGHT CHARTS · OHLCV"
            title={
              <>
                نمودارهایی که
                <span className="gold-text"> تصمیم می‌سازند</span>
              </>
            }
            description="تاریخچهٔ واقعی بازار با موتور TradingView Lightweight Charts؛ بازه‌های زمانی، شمع‌های ژاپنی، میانگین متحرک و شاخص قدرت نسبی."
          />
          <Reveal y={20}>
            <div className="flex items-center gap-2 text-[0.74rem] text-platinum/46">
              <Activity className="h-3.5 w-3.5 text-gold/70" />
              {payload ? `منبع: ${payload.source}` : "—"}
            </div>
          </Reveal>
        </div>

        <Reveal y={44} className="mt-10">
          <div className="panel panel-hover edge-live relative overflow-hidden rounded-[18px] p-4 sm:p-6">
            <span className="topline" />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {SERIES_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setSeriesId(option.id);
                      if (compareId === option.id) setCompareId(null);
                    }}
                    aria-pressed={seriesId === option.id}
                    className={`chip ${seriesId === option.id ? "chip-active" : ""}`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 rounded-full border border-white/8 bg-white/[0.03] p-1">
                {RANGE_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setRange(option.id)}
                    aria-pressed={range === option.id}
                    className={`relative rounded-full px-2.5 py-1 text-[0.76rem] transition-colors ${
                      range === option.id
                        ? "text-champagne"
                        : "text-platinum/50 hover:bg-white/[0.05] hover:text-platinum/74"
                    }`}
                  >
                    {range === option.id ? (
                      <motion.span
                        layoutId="analytics-range-pill"
                        className="absolute inset-0 rounded-full border border-gold/30 bg-gradient-to-b from-gold/[0.2] to-gold/[0.05]"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    ) : null}
                    <span className="relative z-10">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="me-1 flex items-center gap-1.5 text-[0.72rem] text-platinum/42">
                <span className="inline-block h-2.5 w-4 rounded-sm border border-dashed border-ice/60" />
                مقایسهٔ نسبی
              </span>
              {SERIES_OPTIONS.filter((option) => option.id !== seriesId).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setCompareId(compareId === option.id ? null : option.id)}
                  aria-pressed={compareId === option.id}
                  className={`chip ${compareId === option.id ? "chip-active" : ""}`}
                >
                  {option.label}
                </button>
              ))}
              {compareId && compareStats ? (
                <span className="ms-auto flex items-center gap-2 text-[0.72rem] text-platinum/50">
                  <span className="num text-ice/85">{compareSeries?.label}</span>
                  <span
                    className={`num ${
                      compareStats.changePct >= 0 ? "text-emerald-300/90" : "text-rose-300/90"
                    }`}
                  >
                    {formatPercent(compareStats.changePct)}
                  </span>
                  <span>در این بازه</span>
                </span>
              ) : null}
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
              <div className="relative">
                <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <div className="text-[0.76rem] text-platinum/50">{activeSeries?.label ?? "—"}</div>
                    <div className="num mt-1 text-[1.6rem] font-semibold leading-none text-soft">
                      {stats ? formatValue(stats.last, unit) : "—"}
                      <span className="ml-1.5 text-[0.74rem] font-normal text-platinum/46">
                        {unit === "usd" ? "دلار" : "تومان"}
                      </span>
                    </div>
                    {showSma ? (
                      <span className="mt-2 inline-flex items-center gap-1.5 text-[0.68rem] text-platinum/42">
                        <span className="h-[2px] w-4 rounded-full bg-platinum/55" />
                        میانگین متحرک ۲۰ روزه
                      </span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMode(mode === "area" ? "candles" : "area")}
                      aria-pressed={mode === "candles"}
                      className="chip"
                    >
                      {mode === "area" ? "شمعی ژاپنی" : "نمودار ناحیه‌ای"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSma((value) => !value)}
                      aria-pressed={showSma}
                      className={`chip ${showSma ? "!border-gold/40 !text-champagne" : ""}`}
                    >
                      SMA ۲۰
                    </button>
                    <button
                      type="button"
                      onClick={() => void load()}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-platinum/60 transition-colors hover:text-soft"
                      aria-label="بارگذاری مجدد"
                    >
                      <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
                    </button>
                  </div>
                </div>

                <div className="relative h-[340px] w-full sm:h-[420px]">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-4 bottom-0 h-24 bg-[radial-gradient(60%_100%_at_50%_100%,rgba(212,175,55,0.12),transparent_72%)]"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[2.6rem] font-semibold tracking-tight text-white/[0.026] sm:text-[3.4rem]"
                  >
                    {activeSeries?.label ?? ""}
                  </span>
                  <div ref={containerRef} className="chart-shell absolute inset-0" />
                  {loading ? (
                    <div className="absolute inset-0 flex items-center justify-center rounded-[12px] bg-obsidian/40 backdrop-blur-sm">
                      <div className="flex items-center gap-2 text-[0.78rem] text-platinum/55">
                        <span className="h-2 w-2 animate-ping rounded-full bg-gold" />
                        در حال دریافت تاریخچهٔ بازار…
                      </div>
                    </div>
                  ) : null}
                  {error ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[12px] bg-obsidian/60 text-center backdrop-blur-sm">
                      <p className="text-[0.84rem] text-amber-200/80">{error}</p>
                      <button type="button" onClick={() => void load()} className="chip">
                        تلاش دوباره
                      </button>
                    </div>
                  ) : null}
                </div>

                {stats ? (
                  <div
                    dir="ltr"
                    className="mt-3 rounded-[12px] border border-white/6 bg-white/[0.02] px-3.5 py-3"
                  >
                    <div className="flex items-center justify-between text-[0.7rem] text-platinum/46">
                      <span>موقعیت قیمت در بازه</span>
                      <span className="num text-champagne/80">
                        {toPersianDigits(Math.round(rangePos * 100))}٪
                      </span>
                    </div>
                    <div className="relative mt-2.5 h-1.5 w-full rounded-full bg-gradient-to-r from-rose-400/25 via-white/10 to-emerald-400/25">
                      <span
                        className="absolute top-1/2 h-3 w-3 rounded-full border border-champagne/70 bg-champagne shadow-[0_0_12px_2px_rgba(232,205,135,0.55)]"
                        style={{ left: `${rangePos * 100}%`, transform: "translate(-50%, -50%)" }}
                      />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[0.66rem] text-platinum/40">
                      <span className="num">کف {formatValue(stats.low, unit)}</span>
                      <span className="num">سقف {formatValue(stats.high, unit)}</span>
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
                <div className="relative overflow-hidden rounded-[12px] border border-white/8 bg-gradient-to-b from-white/[0.045] to-white/[0.01] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <span className="topline" />
                  <div className="text-[0.7rem] text-platinum/46">تغییر در بازه</div>
                  <div
                    className={`num mt-1 text-[1rem] ${
                      (stats?.changePct ?? 0) >= 0 ? "text-emerald-300" : "text-rose-300"
                    }`}
                  >
                    {stats ? formatPercent(stats.changePct) : "—"}
                  </div>
                </div>
                <div className="relative overflow-hidden rounded-[12px] border border-white/8 bg-gradient-to-b from-white/[0.045] to-white/[0.01] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <span className="topline" />
                  <div className="text-[0.7rem] text-platinum/46">سقف بازه</div>
                  <div className="num mt-1 text-[0.94rem] text-soft/85">
                    {stats ? formatValue(stats.high, unit) : "—"}
                  </div>
                </div>
                <div className="relative overflow-hidden rounded-[12px] border border-white/8 bg-gradient-to-b from-white/[0.045] to-white/[0.01] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <span className="topline" />
                  <div className="text-[0.7rem] text-platinum/46">کف بازه</div>
                  <div className="num mt-1 text-[0.94rem] text-soft/85">
                    {stats ? formatValue(stats.low, unit) : "—"}
                  </div>
                </div>
                <div className="relative overflow-hidden rounded-[12px] border border-white/8 bg-gradient-to-b from-white/[0.045] to-white/[0.01] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                  <span className="topline" />
                  <div className="flex items-center justify-between">
                    <span className="text-[0.7rem] text-platinum/46">RSI ۱۴</span>
                    <span className="num text-[0.8rem] text-champagne/85">
                      {stats?.rsi ? toPersianDigits(stats.rsi.toFixed(1)) : "—"}
                    </span>
                  </div>
                  <div className="mt-1 flex justify-center">
                    <RsiGauge value={stats?.rsi ?? null} />
                  </div>
                  <div className="mt-0.5 text-center text-[0.66rem] text-platinum/42">
                    {stats?.rsi == null
                      ? "داده کافی نیست"
                      : stats.rsi > 70
                        ? "اشباع خرید"
                        : stats.rsi < 30
                          ? "اشباع فروش"
                          : "ناحیهٔ متعادل"}
                  </div>
                </div>
                <div className="relative overflow-hidden rounded-[12px] border border-white/8 bg-gradient-to-b from-white/[0.045] to-white/[0.01] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] lg:col-span-1">
                  <span className="topline" />
                  <div className="text-[0.7rem] text-platinum/46">نوسان سالانه‌شده</div>
                  <div className="num mt-1 text-[0.94rem] text-soft/85">
                    {stats ? `${toPersianDigits(stats.volatility.toFixed(1))}٪` : "—"}
                  </div>
                </div>
                <div className="relative overflow-hidden rounded-[12px] border border-white/8 bg-gradient-to-b from-white/[0.045] to-white/[0.01] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] lg:col-span-1">
                  <span className="topline" />
                  <div className="text-[0.7rem] text-platinum/46">میانگین متحرک ۲۰ روزه</div>
                  <div className="num mt-1 text-[0.94rem] text-soft/85">
                    {lastSma != null ? formatValue(lastSma, unit) : "—"}
                  </div>
                  {stats && lastSma != null ? (
                    <div
                      className={`num mt-1 text-[0.68rem] ${
                        stats.last >= lastSma ? "text-emerald-300/85" : "text-rose-300/85"
                      }`}
                    >
                      {stats.last >= lastSma ? "▲ قیمت بالای میانگین" : "▼ قیمت زیر میانگین"}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[0.68rem] text-platinum/40">
              <span>شاخص‌ها بر اساس دادهٔ تاریخی همین منبع محاسبه شده‌اند؛ توصیهٔ سرمایه‌گذاری نیست.</span>
              <span className="num">
                {payload ? `به‌روزرسانی ${toPersianDigits(new Date(payload.fetchedAt).toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }))}` : "—"}
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
