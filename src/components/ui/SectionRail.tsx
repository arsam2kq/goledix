"use client";

import { clsx } from "clsx";
import { useNav } from "@/store/useNav";

const ITEMS = [
  { id: "top", index: "۰۰", label: "آغاز" },
  { id: "showcase", index: "۰۱", label: "تجربهٔ سه‌بعدی" },
  { id: "market", index: "۰۲", label: "بازار زنده" },
  { id: "analytics", index: "۰۳", label: "تحلیل بازار" },
  { id: "calculator", index: "۰۴", label: "ماشین‌حساب" },
  { id: "news", index: "۰۵", label: "اتاق خبر" },
];

export function SectionRail() {
  const active = useNav((state) => state.active);

  return (
    <nav
      aria-label="پیمایش بخش‌ها"
      className="pointer-events-none fixed left-6 top-1/2 z-[75] hidden -translate-y-1/2 flex-col gap-0.5 2xl:flex"
    >
      <span
        aria-hidden
        className="absolute inset-y-3 left-[2px] w-px bg-gradient-to-b from-transparent via-platinum/15 to-transparent"
      />

      {ITEMS.map((item) => {
        const isActive = active === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-current={isActive ? "true" : undefined}
            className="pointer-events-auto group flex items-center gap-3 py-1.5"
          >
            <span className="relative z-10 flex h-3.5 w-1.5 items-center justify-center">
              <span
                className={clsx(
                  "block rounded-full transition-all duration-500",
                  isActive
                    ? "h-3.5 w-1.5 bg-gradient-to-b from-champagne to-gold shadow-[0_0_14px_rgba(212,175,55,0.75)]"
                    : "h-1.5 w-1.5 bg-platinum/22 group-hover:bg-platinum/55",
                )}
              />
            </span>
            <span className="flex items-baseline gap-2 whitespace-nowrap">
              <span
                className={clsx(
                  "num text-[0.68rem] transition-colors duration-500",
                  isActive ? "text-champagne/90" : "text-platinum/30 group-hover:text-platinum/60",
                )}
              >
                {item.index}
              </span>
              <span
                className={clsx(
                  "text-[0.76rem] transition-opacity duration-500",
                  isActive ? "text-soft/90" : "text-platinum/38 opacity-0 group-hover:opacity-100",
                )}
              >
                {item.label}
              </span>
            </span>
          </a>
        );
      })}
    </nav>
  );
}
