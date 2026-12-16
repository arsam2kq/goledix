"use client";

import { ArrowUp } from "lucide-react";
import { useMarket } from "@/store/useMarket";
import { formatClock, formatDateLong, formatPercent, formatValue } from "@/lib/format";

export function Footer() {
  const snapshot = useMarket((state) => state.snapshot);
  const board = [
    { key: "geram18", label: "طلای ۱۸ عیار" },
    { key: "geram24", label: "طلای ۲۴ عیار" },
    { key: "price_dollar_rl", label: "دلار آمریکا" },
    { key: "ons", label: "انس جهانی" },
  ].map((row) => ({ label: row.label, quote: snapshot?.quotes[row.key] ?? null }));

  return (
    <footer className="relative z-10 mt-10 overflow-hidden border-t border-white/6 bg-gradient-to-b from-transparent via-obsidian/80 to-obsidian pb-10 pt-16">
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/35 to-transparent" />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(212,175,55,0.09),transparent_72%)]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -bottom-6 select-none bg-gradient-to-b from-white/[0.075] via-white/[0.028] to-transparent bg-clip-text text-center text-[17vw] font-semibold leading-none tracking-[0.16em] text-transparent"
      >
        GOLEDIX
      </span>
      <div className="section-shell">
        <div className="mb-10">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="tag">بازار همین حالا</span>
            <span className="flex items-center gap-2 text-[0.72rem] text-platinum/46">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold/50" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold" />
              </span>
              {snapshot ? `به‌روزرسانی ${formatClock(snapshot.fetchedAt)}` : "در حال اتصال"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {board.map((row) => {
              const up = (row.quote?.changePct ?? 0) >= 0;
              return (
                <div
                  key={row.label}
                  className="relative overflow-hidden rounded-[14px] border border-white/8 bg-gradient-to-b from-white/[0.04] to-white/[0.01] px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
                >
                  <span className="topline" />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[0.74rem] text-platinum/50">{row.label}</span>
                    <span className={`num text-[0.7rem] ${up ? "text-emerald-300/85" : "text-rose-300/85"}`}>
                      {row.quote ? formatPercent(row.quote.changePct) : "—"}
                    </span>
                  </div>
                  <div className="num mt-2 text-[0.98rem] text-soft/90">
                    {row.quote ? formatValue(row.quote.value, row.quote.unit) : "—"}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/25 bg-gold/5">
                <svg viewBox="0 0 24 24" className="h-4 w-4">
                  <defs>
                    <linearGradient id="ft-gold" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#f8ecc9" />
                      <stop offset="55%" stopColor="#d4af37" />
                      <stop offset="100%" stopColor="#a9822a" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M3 8.5 6.2 15h11.6L21 8.5 18 5H6L3 8.5Z"
                    fill="url(#ft-gold)"
                    stroke="rgba(255,255,255,0.3)"
                    strokeWidth="0.6"
                  />
                </svg>
              </span>
              <span className="text-[1rem] font-semibold tracking-[0.24em] text-soft">GOLEDIX</span>
            </div>
            <p className="mt-4 max-w-sm text-[0.84rem] leading-7 text-platinum/50">
              پلتفرم تحلیل بازار طلا، سکه، ارز و فلزات گران‌بها؛ ساخته‌شده برای تصمیم‌گیری سریع‌تر و
              دقیق‌تر در بازار ایران و جهان.
            </p>
            <div className="mt-5 flex flex-col gap-1.5 text-[0.74rem] text-platinum/42">
              <span>منبع قیمت‌ها: TGJU · تاریخچه: TGJU و Yahoo Finance</span>
              <span>
                آخرین به‌روزرسانی داده: {snapshot ? formatClock(snapshot.fetchedAt) : "—"} ·{" "}
                {formatDateLong(new Date().toISOString())}
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-[0.78rem] tracking-[0.16em] text-platinum/55">پلتفرم</h4>
            <ul className="mt-4 flex flex-col gap-2.5 text-[0.84rem] text-platinum/62">
              <li>
                <a href="#market" className="link-underline transition-colors hover:text-champagne">
                  بازار زنده
                </a>
              </li>
              <li>
                <a href="#analytics" className="link-underline transition-colors hover:text-champagne">
                  تحلیل تکنیکال
                </a>
              </li>
              <li>
                <a href="#calculator" className="link-underline transition-colors hover:text-champagne">
                  ماشین‌حساب طلا
                </a>
              </li>
              <li>
                <a href="#news" className="link-underline transition-colors hover:text-champagne">
                  اتاق خبر
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[0.78rem] tracking-[0.16em] text-platinum/55">داده و منابع</h4>
            <ul className="mt-4 flex flex-col gap-2.5 text-[0.84rem] text-platinum/62">
              <li>
                <a
                  href="https://www.tgju.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline transition-colors hover:text-champagne"
                >
                  TGJU
                </a>
              </li>
              <li>
                <a
                  href="https://finance.yahoo.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline transition-colors hover:text-champagne"
                >
                  Yahoo Finance
                </a>
              </li>
              <li>
                <a
                  href="https://www.tradingview.com/lightweight-charts/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline transition-colors hover:text-champagne"
                >
                  Lightweight Charts
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[0.78rem] tracking-[0.16em] text-platinum/55">یادآوری</h4>
            <p className="mt-4 text-[0.78rem] leading-7 text-platinum/46">
              این پلتفرم ابزار تحلیلی است و توصیهٔ خرید یا فروش ارائه نمی‌دهد. قیمت‌های نمایش‌داده‌شده
              از منابع عمومی بازار دریافت می‌شوند و ممکن است با نرخ معاملهٔ شما تفاوت داشته باشند.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/6 pt-6 sm:flex-row">
          <span className="text-[0.74rem] text-platinum/38">
            © ۲۰۲۶ GOLEDIX — تمامی حقوق محفوظ است.
          </span>
          <a
            href="#top"
            className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-[0.74rem] text-platinum/55 transition-colors hover:border-gold/35 hover:text-champagne"
          >
            بازگشت به بالا
            <ArrowUp className="h-3 w-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}
