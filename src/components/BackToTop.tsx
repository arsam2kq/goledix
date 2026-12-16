"use client";

import { useEffect, useRef } from "react";
import { ArrowUp } from "lucide-react";

const RADIUS = 20;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// Floating return-to-top control with a ring that tracks page progress.
export function BackToTop() {
  const buttonRef = useRef<HTMLAnchorElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const visible = window.scrollY > 720;

      const button = buttonRef.current;
      if (button) {
        button.style.opacity = visible ? "1" : "0";
        button.style.transform = visible ? "translateY(0) scale(1)" : "translateY(14px) scale(0.92)";
        button.style.pointerEvents = visible ? "auto" : "none";
      }
      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = `${(CIRCUMFERENCE * (1 - progress)).toFixed(2)}`;
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <a
      ref={buttonRef}
      href="#top"
      aria-label="بازگشت به بالای صفحه"
      className="group fixed bottom-5 right-5 z-[78] flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-obsidian/80 text-platinum/70 opacity-0 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-[opacity,transform,border-color,color] duration-500 ease-out hover:border-gold/40 hover:text-champagne sm:bottom-7 sm:right-7"
      style={{ opacity: 0, transform: "translateY(14px) scale(0.92)", pointerEvents: "none" }}
    >
      <svg viewBox="0 0 48 48" className="pointer-events-none absolute inset-0 h-full w-full -rotate-90">
        <circle cx="24" cy="24" r={RADIUS} fill="none" stroke="rgba(221,225,232,0.1)" strokeWidth="1.5" />
        <circle
          ref={ringRef}
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          stroke="url(#btt-gold)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE}
        />
        <defs>
          <linearGradient id="btt-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e8cd87" />
            <stop offset="100%" stopColor="#d4af37" />
          </linearGradient>
        </defs>
      </svg>
      <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
    </a>
  );
}
