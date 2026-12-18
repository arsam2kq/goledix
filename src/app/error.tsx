"use client";

import { useEffect } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { publicPath } from "@/lib/data-source";

export default function ErrorBoundary({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="relative flex min-h-screen items-center justify-center px-5">
      <div className="grid-lines" aria-hidden />
      <div className="aurora" aria-hidden />
      <div className="vignette" aria-hidden />

      <div className="panel edge-gold relative z-10 w-full max-w-lg overflow-hidden rounded-[18px] p-8 text-center">
        <span className="topline" />
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-[12px] border border-amber-400/30 bg-amber-400/[0.08]">
          <TriangleAlert className="h-5 w-5 text-amber-200/90" />
        </span>
        <h1 className="mt-5 text-[1.35rem] font-semibold text-soft">مشکلی در بارگذاری پیش آمد</h1>
        <p className="mt-3 text-[0.85rem] leading-7 text-platinum/62">
          بخشی از صفحه به‌درستی بارگذاری نشد. می‌توانید دوباره تلاش کنید؛ اگر مشکل ادامه داشت، صفحه را
          بازخوانی کنید.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => retry()} className="btn-gold">
            <RefreshCw className="h-4 w-4" />
            تلاش دوباره
          </button>
          <a href={publicPath("/") || "/"} className="btn-ghost">
            بازگشت به خانه
          </a>
        </div>
      </div>
    </main>
  );
}
