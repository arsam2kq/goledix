"use client";

import { useScene } from "@/store/useScene";

export function ScrollProgress() {
  const scroll = useScene((state) => state.scroll);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2px] bg-white/5">
      <div
        className="h-full origin-right bg-gradient-to-l from-champagne via-gold to-champagne/40 shadow-[0_0_14px_rgba(212,175,55,0.65)] transition-transform duration-150 ease-out"
        style={{ transform: `scaleX(${Math.min(1, Math.max(0, scroll))})` }}
      />
    </div>
  );
}
