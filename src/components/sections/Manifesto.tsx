"use client";

import { ArrowLeft } from "lucide-react";
import { Parallax, Reveal } from "@/components/ui/Reveal";
import { useMarket } from "@/store/useMarket";
import { toPersianDigits } from "@/lib/format";

export function Manifesto() {
  const snapshot = useMarket((state) => state.snapshot);
  const marketCount = snapshot ? Object.keys(snapshot.quotes).length : 0;

  const stats = [
    { value: marketCount ? toPersianDigits(marketCount) : "۱۴", label: "بازار زنده" },
    { value: "۳۰", label: "ثانیه فاصلهٔ به‌روزرسانی" },
    { value: "۵", label: "سال تاریخچهٔ بازار" },
  ];

  return (
    <section className="relative scroll-mt-24 py-20 lg:py-28">
      <span className="section-edge" aria-hidden />
      <div className="section-shell relative z-10">
        <Parallax speed={0.1}>
          <div className="relative overflow-hidden rounded-[18px] border border-white/[0.07] bg-gradient-to-b from-white/[0.03] to-transparent px-6 py-14 text-center sm:px-14">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-gold/50 to-transparent" />
            <span aria-hidden className="pointer-events-none absolute left-4 top-4 h-5 w-5 border-l border-t border-gold/30" />
            <span aria-hidden className="pointer-events-none absolute right-4 top-4 h-5 w-5 border-r border-t border-gold/30" />
            <span aria-hidden className="pointer-events-none absolute bottom-4 left-4 h-5 w-5 border-b border-l border-gold/30" />
            <span aria-hidden className="pointer-events-none absolute bottom-4 right-4 h-5 w-5 border-b border-r border-gold/30" />
            <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[520px] -translate-x-1/2 bg-[radial-gradient(50%_100%_at_50%_0%,rgba(212,175,55,0.16),transparent_70%)]" />
            <span
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/[0.08]"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/[0.04]"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute -top-10 right-6 select-none font-serif text-[11rem] leading-none text-gold/[0.07] sm:right-12"
            >
              ”
            </span>
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-24 left-6 select-none font-serif text-[11rem] leading-none text-gold/[0.05] sm:left-12"
            >
              “
            </span>

            <Reveal y={30}>
              <span className="eyebrow justify-center">فلسفهٔ گلدیکس</span>
            </Reveal>

            <Reveal y={36} delay={0.08}>
              <p className="mx-auto mt-6 max-w-3xl text-balance text-[clamp(1.3rem,2.9vw,2.2rem)] font-medium leading-[1.85] text-soft/90">
                بازار طلا پر از نویز است. ما نویز را حذف می‌کنیم و
                <span className="gold-text"> سیگنال </span>
                را نگه می‌داریم — با دادهٔ واقعی، شفاف و قابل ردیابی.
              </p>
            </Reveal>

            <Reveal y={20} delay={0.14}>
              <div className="mx-auto mt-10 flex max-w-md items-center gap-3">
                <span className="h-px flex-1 bg-gradient-to-l from-transparent via-gold/45 to-transparent" />
                <span className="tag !text-platinum/42">REAL DATA · OPEN METHOD</span>
                <span className="h-px flex-1 bg-gradient-to-r from-transparent via-gold/45 to-transparent" />
              </div>
            </Reveal>

            <div className="mx-auto mt-8 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
              {stats.map((stat, index) => (
                <Reveal key={stat.label} y={26} delay={0.18 + index * 0.06}>
                  <div className="relative overflow-hidden rounded-[14px] border border-white/8 bg-gradient-to-b from-white/[0.05] to-white/[0.01] px-4 py-5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                    <span className="topline" />
                    <span className="mx-auto mb-3 block h-1.5 w-1.5 rounded-full bg-gold/70 shadow-[0_0_10px_2px_rgba(212,175,55,0.45)]" />
                    <span className="num block text-[clamp(1.4rem,3vw,2rem)] font-semibold text-soft">
                      {stat.value}
                    </span>
                    <span className="mt-1.5 block text-[0.74rem] text-platinum/46">{stat.label}</span>
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal y={22} delay={0.24}>
              <div className="mt-9 flex justify-center">
                <a href="#market" className="btn-ghost group">
                  دیدن بازار زنده
                  <ArrowLeft className="h-4 w-4 opacity-70 transition-transform duration-300 group-hover:-translate-x-1" />
                </a>
              </div>
            </Reveal>
          </div>
        </Parallax>
      </div>
    </section>
  );
}
