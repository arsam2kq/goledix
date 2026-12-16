"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useMarket } from "@/store/useMarket";
import { useNav } from "@/store/useNav";
import { formatClock, formatPercent, formatToman } from "@/lib/format";
import { LiveDot } from "./ui/LiveDot";

const LINKS = [
  { href: "#market", label: "بازار زنده" },
  { href: "#analytics", label: "تحلیل بازار" },
  { href: "#calculator", label: "ماشین‌حساب طلا" },
  { href: "#news", label: "اخبار" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const snapshot = useMarket((state) => state.snapshot);
  const active = useNav((state) => state.active);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const gold18 = snapshot?.quotes.geram18 ?? null;
  const goldUp = (gold18?.changePct ?? 0) >= 0;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-[80]">
      <div
        className={`mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 transition-all duration-500 sm:px-6 ${
          scrolled ? "mt-3" : "mt-5"
        }`}
      >
        <div
          className={`relative flex w-full items-center justify-between gap-4 rounded-full border px-4 py-2.5 transition-all duration-500 sm:px-5 ${
            scrolled
              ? "border-white/14 bg-obsidian/78 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.92)] backdrop-blur-2xl"
              : "border-transparent bg-transparent"
          }`}
        >
          {scrolled ? <span className="topline" /> : null}
          <a href="#top" className="group flex items-center gap-2.5">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-gold/25 bg-gold/5 transition-all duration-500 group-hover:border-gold/50 group-hover:shadow-[0_0_22px_-4px_rgba(212,175,55,0.6)]">
              <svg viewBox="0 0 24 24" className="h-4 w-4">
                <defs>
                  <linearGradient id="nav-gold" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f8ecc9" />
                    <stop offset="55%" stopColor="#d4af37" />
                    <stop offset="100%" stopColor="#a9822a" />
                  </linearGradient>
                </defs>
                <path
                  d="M3 8.5 6.2 15h11.6L21 8.5 18 5H6L3 8.5Z"
                  fill="url(#nav-gold)"
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="0.6"
                />
              </svg>
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[1rem] font-semibold tracking-[0.24em] text-soft">GOLEDIX</span>
              <span className="mt-1 text-[0.68rem] tracking-[0.18em] text-platinum/50">
                گلدیکس · بازار طلا
              </span>
            </span>
          </a>

          <nav className="hidden items-center gap-1 lg:flex">
            {LINKS.map((link) => {
              const isActive = active === link.href.slice(1);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative rounded-full px-3.5 py-2 text-[0.88rem] transition-colors hover:bg-white/[0.04] hover:text-soft ${
                    isActive ? "text-soft" : "text-platinum/70"
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="absolute inset-0 rounded-full bg-white/[0.07]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  ) : null}
                  <span className="relative z-10">{link.label}</span>
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active-underline"
                      aria-hidden
                      className="pointer-events-none absolute inset-x-3 bottom-0.5 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  ) : null}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-full border border-gold/20 bg-gold/[0.06] px-3 py-1.5 xl:flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold/50" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold shadow-[0_0_10px_2px_rgba(212,175,55,0.55)]" />
              </span>
              <span className="text-[0.72rem] text-platinum/55">۱۸ عیار</span>
              <span className="num text-[0.8rem] text-soft/92">
                {gold18 ? formatToman(gold18.value) : "—"}
              </span>
              <span
                className={`num text-[0.72rem] ${goldUp ? "text-emerald-300/90" : "text-rose-300/90"}`}
              >
                {gold18 ? formatPercent(gold18.changePct) : "—"}
              </span>
            </div>
            <div className="hidden items-center gap-2 rounded-full border border-white/8 bg-white/[0.03] px-3 py-1.5 md:flex lg:hidden xl:flex">
              <LiveDot />
              <span className="text-[0.76rem] text-platinum/62">
                {snapshot ? `به‌روزرسانی ${formatClock(snapshot.fetchedAt)}` : "در حال اتصال"}
              </span>
            </div>
            <a href="#analytics" className="btn-gold hidden !px-5 !py-2 !text-[0.8rem] sm:inline-flex">
              تحلیل زنده
            </a>
            <button
              ref={toggleRef}
              type="button"
              aria-label="منو"
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((value) => !value)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-soft lg:hidden"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      <div
        id="mobile-nav"
        aria-hidden={!open}
        className={`relative mx-4 overflow-hidden rounded-[18px] border border-white/10 bg-obsidian/92 backdrop-blur-2xl transition-all duration-500 lg:hidden ${
          open ? "mt-2 max-h-[30rem] opacity-100" : "max-h-0 border-transparent opacity-0"
        }`}
      >
        <span className="topline" />
        <div className="flex flex-col p-3">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-[12px] px-4 py-3 text-sm text-platinum/78 transition-colors hover:bg-white/5 hover:text-soft"
            >
              {link.label}
            </a>
          ))}
        </div>
        <div className="mx-3 mb-3 grid grid-cols-3 gap-2 border-t border-white/8 pt-3">
          {[
            { label: "۱۸ عیار", value: gold18 ? formatToman(gold18.value) : "—" },
            {
              label: "دلار",
              value: snapshot?.quotes.price_dollar_rl
                ? formatToman(snapshot.quotes.price_dollar_rl.value)
                : "—",
            },
            {
              label: "انس",
              value: snapshot?.quotes.ons ? formatPercent(snapshot.quotes.ons.changePct) : "—",
            },
          ].map((row) => (
            <div key={row.label} className="rounded-[10px] border border-white/6 bg-white/[0.02] px-2.5 py-2">
              <div className="text-[0.66rem] text-platinum/46">{row.label}</div>
              <div className="num mt-1 text-[0.8rem] text-soft/85">{row.value}</div>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
}
