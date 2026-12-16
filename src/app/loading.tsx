export default function Loading() {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-obsidian">
      <div className="grid-lines" aria-hidden />
      <div className="flex flex-col items-center gap-5">
        <span className="relative flex h-11 w-11 items-center justify-center">
          <span className="absolute inset-0 rounded-full border border-gold/25" />
          <span className="absolute inset-0 animate-[pulse-ring_2.4s_ease-out_infinite] rounded-full border border-gold/40" />
          <svg viewBox="0 0 24 24" className="h-5 w-5">
            <defs>
              <linearGradient id="ld-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f8ecc9" />
                <stop offset="55%" stopColor="#d4af37" />
                <stop offset="100%" stopColor="#a9822a" />
              </linearGradient>
            </defs>
            <path
              d="M3 8.5 6.2 15h11.6L21 8.5 18 5H6L3 8.5Z"
              fill="url(#ld-gold)"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="0.6"
            />
          </svg>
        </span>
        <span className="text-[0.74rem] tracking-[0.28em] text-platinum/46">در حال بارگذاری…</span>
      </div>
    </div>
  );
}
