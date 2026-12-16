import { clsx } from "clsx";
import { formatClock } from "@/lib/format";
import type { MarketSnapshot } from "@/lib/types";

type DataBadgeProps = {
  snapshot: MarketSnapshot | null;
  error?: string | null;
  className?: string;
  compact?: boolean;
};

export function DataBadge({ snapshot, error, className, compact = false }: DataBadgeProps) {
  if (error) {
    return (
      <span
        className={clsx(
          "inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/[0.07] px-3 py-1 text-[0.76rem] text-amber-200/90",
          className,
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
        {compact ? "داده در دسترس نیست" : `اتصال به منبع داده برقرار نشد — ${error}`}
      </span>
    );
  }

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.055] px-3 py-1 text-[0.76rem] text-platinum/62",
        className,
      )}
    >
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inset-0 animate-[pulse-ring_2.6s_ease-out_infinite] rounded-full bg-emerald-300/70" />
        <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-300" />
      </span>
      {snapshot ? (
        <>
          <span>{compact ? "زنده" : "داده زنده"}</span>
          <span className="h-2.5 w-px bg-white/12" />
          <span className="num">{formatClock(snapshot.fetchedAt)}</span>
          {!compact ? <span className="text-platinum/46">· {snapshot.source}</span> : null}
        </>
      ) : (
        <span>در حال دریافت داده…</span>
      )}
    </span>
  );
}
