import { clsx } from "clsx";

export function LiveDot({ className, label }: { className?: string; label?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-2 text-[0.7rem]", className)}>
      <span className="relative flex h-2 w-2">
        <span className="absolute inset-0 animate-[pulse-ring_2.6s_ease-out_infinite] rounded-full bg-emerald-300/70" />
        <span className="relative h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_10px_2px_rgba(110,231,183,0.55)]" />
      </span>
      {label ? <span className="text-platinum/66">{label}</span> : null}
    </span>
  );
}
