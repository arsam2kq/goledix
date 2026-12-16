"use client";

import { ArrowLeft, ArrowUpLeft } from "lucide-react";
import { useMarket } from "@/store/useMarket";
import { formatPercent, formatToman } from "@/lib/format";
import { Reveal } from "@/components/ui/Reveal";
import { Spotlight } from "@/components/ui/Spotlight";

const SOURCES = [
  { label: "قیمت لحظه‌ای", value: "TGJU" },
  { label: "تاریخچهٔ بازار", value: "Yahoo Finance" },
  { label: "موتور نمودار", value: "Lightweight Charts" },
];

export function CtaBand() {
  const snapshot = useMarket((state) => state.snapshot);
  const gold18 = snapshot?.quotes.geram18 ?? null;

  return (
    <section className="relative py-16 lg:py-24">
      <div className="section-shell relative z-10">
        <div className="panel edge-live relative overflow-hidden rounded-[18px] px-6 py-14 text-center sm:px-14">
          <span className="topline" />
          <Spotlight />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_50%_0%,rgba(212,175,55,0.16),transparent_70%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 left-1/2 h-64 w-[560px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(167,182,216,0.12),transparent_75%)] blur-3xl"
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[18px]">
            <span className="absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/[0.09]" />
            <span className="absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.05]" />
            <span className="absolute left-1/2 top-1/2 h-[190px] w-[190px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/[0.12]" />
            <div className="absolute inset-x-[-30%] bottom-[-70%] h-[190%] [background-image:linear-gradient(rgba(212,175,55,0.22)_1px,transparent_1px),linear-gradient(90deg,rgba(212,175,55,0.16)_1px,transparent_1px)] [background-size:58px_58px] [mask-image:linear-gradient(to_top,black,transparent_62%)] [transform:perspective(620px)_rotateX(64deg)] [transform-origin:50%_100%]" />
          </div>

          <div className="relative z-10">
          <Reveal y={26}>
            <span className="tag justify-center">GOLEDIX · LIVE MARKET</span>
          </Reveal>

          <Reveal y={32} delay={0.06}>
            <h2 className="display mt-4 text-[clamp(1.7rem,3.4vw,2.6rem)] font-semibold text-soft">
              بازار را <span className="gold-text">زنده</span> ببینید
            </h2>
          </Reveal>

          <Reveal y={26} delay={0.12}>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-[0.94rem] leading-[2.05] text-platinum/62">
              قیمت‌های لحظه‌ای طلا، سکه و ارز را با نمودارهای تکنیکال، شاخص‌های بازار و ماشین‌حساب
              حرفه‌ای دنبال کنید.
            </p>
          </Reveal>

          <Reveal y={24} delay={0.18}>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <a href="#market" className="btn-gold group">
                مشاهدهٔ بازار زنده
                <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
              </a>
              <a href="#analytics" className="btn-ghost group">
                تحلیل تکنیکال
                <ArrowUpLeft className="h-4 w-4 opacity-60 transition-transform duration-300 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </Reveal>

          <Reveal y={20} delay={0.21}>
            <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-gold/20 bg-gold/[0.06] px-4 py-1.5 text-[0.74rem] text-platinum/60">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold/50" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_10px_2px_rgba(212,175,55,0.55)]" />
              </span>
              <span>طلای ۱۸ عیار همین حالا</span>
              <span className="num text-soft/92">{gold18 ? formatToman(gold18.value) : "—"}</span>
              {gold18 ? (
                <span
                  className={`num ${
                    gold18.changePct >= 0 ? "text-emerald-300/90" : "text-rose-300/90"
                  }`}
                >
                  {formatPercent(gold18.changePct)}
                </span>
              ) : null}
            </div>
          </Reveal>

          <Reveal y={20} delay={0.24}>
            <div className="mx-auto mt-10 grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
              {SOURCES.map((source) => (
                <div
                  key={source.value}
                  className="relative overflow-hidden rounded-[12px] border border-white/8 bg-white/[0.02] px-4 py-3 text-center transition-colors duration-500 hover:border-gold/25"
                >
                  <Spotlight />
                  <div className="text-[0.7rem] text-platinum/46">{source.label}</div>
                  <div className="num mt-1 text-[0.86rem] text-soft/90">{source.value}</div>
                </div>
              ))}
            </div>
          </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
