"use client";

import { useEffect, useRef, useState } from "react";
import { toPersianDigits } from "@/lib/format";

export function Preloader() {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [done, setDone] = useState(false);
  const startRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      return;
    }

    startRef.current = performance.now();
    let frame = 0;
    const duration = 1350;

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const eased = Math.min(1, elapsed / duration);
      setProgress(Math.round((1 - Math.pow(1 - eased, 2.2)) * 100));
      if (eased < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setLeaving(true);
        window.setTimeout(() => setDone(true), 900);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  if (done) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="در حال بارگذاری محیط سه‌بعدی"
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-obsidian transition-all duration-[850ms] ease-[cubic-bezier(0.76,0,0.24,1)] ${
        leaving ? "-translate-y-full opacity-0" : "translate-y-0 opacity-100"
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,rgba(212,175,55,0.14),transparent_70%)]" />
      <div className="grid-lines" aria-hidden />
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center text-[19vw] font-semibold leading-none tracking-[0.18em] text-white/[0.022]"
      >
        GOLEDIX
      </span>

      <div className="relative flex flex-col items-center gap-8">
        <div className="flex items-center gap-3">
          <span className="relative flex h-11 w-11 items-center justify-center">
            <span className="absolute -inset-1.5 rounded-full bg-[conic-gradient(from_0deg,transparent,rgba(232,205,135,0.7),transparent_36%)] [animation:slow-spin_3.2s_linear_infinite]" />
            <span className="absolute -inset-1 rounded-full bg-obsidian" />
            <span className="absolute inset-0 rounded-full border border-gold/30" />
            <span className="absolute inset-0 animate-[pulse-ring_2.4s_ease-out_infinite] rounded-full border border-gold/40" />
            <svg viewBox="0 0 24 24" className="relative h-5 w-5">
              <defs>
                <linearGradient id="pl-gold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#f8ecc9" />
                  <stop offset="55%" stopColor="#d4af37" />
                  <stop offset="100%" stopColor="#a9822a" />
                </linearGradient>
              </defs>
              <path
                d="M3 8.5 6.2 15h11.6L21 8.5 18 5H6L3 8.5Z"
                fill="url(#pl-gold)"
                stroke="rgba(255,255,255,0.35)"
                strokeWidth="0.6"
              />
            </svg>
          </span>
          <span className="text-lg font-semibold tracking-[0.32em] text-soft">GOLEDIX</span>
        </div>

        <div className="relative h-[2px] w-60 overflow-hidden rounded-full bg-white/12">
          <div
            className="h-full rounded-full bg-gradient-to-l from-champagne via-gold to-champagne shadow-[0_0_16px_rgba(212,175,55,0.8)] transition-[width] duration-150 ease-out"
            style={{ width: `${progress}%` }}
          />
          <span className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/60 to-transparent [animation:pl-sweep_1.5s_ease-in-out_infinite]" />
        </div>

        <div className="flex items-center gap-3 text-[0.76rem] tracking-[0.3em] text-platinum/55">
          <span className="num">{toPersianDigits(progress.toString().padStart(3, "0"))}</span>
          <span>بارگذاری محیط سه‌بعدی</span>
        </div>
      </div>
    </div>
  );
}
