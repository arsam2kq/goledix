"use client";

import { useMarket } from "@/store/useMarket";
import { formatPercent, formatValue, toPersianDigits } from "@/lib/format";
import type { Quote } from "@/lib/types";

function TickerItem({ quote }: { quote: Quote }) {
  const up = quote.trend === "up";
  const down = quote.trend === "down";
  return (
    <span className="flex shrink-0 items-center gap-2.5 border-l border-white/6 px-5 text-[0.8rem]">
      <span className="text-platinum/55">{quote.label}</span>
      <span className="num text-soft/90">{formatValue(quote.value, quote.unit)}</span>
      <span
        className={`num text-[0.76rem] ${
          up ? "text-emerald-300/90" : down ? "text-rose-300/90" : "text-platinum/50"
        }`}
      >
        {up ? "▲" : down ? "▼" : "•"} {formatPercent(quote.changePct)}
      </span>
    </span>
  );
}

export function TickerStrip() {
  const snapshot = useMarket((state) => state.snapshot);
  const quotes = snapshot ? Object.values(snapshot.quotes) : [];

  if (!quotes.length) {
    return (
      <div className="relative z-10 h-px w-full">
        <div className="hairline" />
      </div>
    );
  }

  const doubled = [...quotes, ...quotes];

  return (
    <div className="group/tape relative z-10 w-full overflow-hidden border-y border-white/10 bg-obsidian/55 backdrop-blur-xl">
      <span className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-px bg-gradient-to-r from-transparent via-white/12 to-transparent" />
      <span className="pointer-events-none absolute inset-y-0 left-0 z-20 flex items-center gap-2 bg-gradient-to-r from-obsidian via-obsidian/92 to-transparent pl-5 pr-12 text-[0.68rem] tracking-[0.24em] text-champagne/85">
        <span className="h-1.5 w-1.5 animate-[breathe_4.5s_ease-in-out_infinite] rounded-full bg-emerald-300" />
        LIVE
      </span>
      <span className="pointer-events-none absolute inset-y-0 right-0 z-20 flex items-center gap-2 bg-gradient-to-l from-obsidian via-obsidian/92 to-transparent pr-5 pl-12 text-[0.68rem] text-platinum/50">
        <span className="num">{toPersianDigits(quotes.length)}</span>
        <span>بازار · منبع TGJU</span>
      </span>
      <div
        className="mask-fade-x flex w-max animate-[marquee_62s_linear_infinite] py-2.5 group-hover/tape:[animation-play-state:paused]"
        dir="ltr"
      >
        {doubled.map((quote, index) => (
          <TickerItem key={`${quote.key}-${index}`} quote={quote} />
        ))}
      </div>
    </div>
  );
}
