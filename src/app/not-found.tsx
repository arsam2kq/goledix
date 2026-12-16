import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-5">
      <div className="grid-lines" aria-hidden />
      <div className="aurora" aria-hidden />
      <div className="vignette" aria-hidden />

      <div className="panel edge-gold relative z-10 w-full max-w-lg overflow-hidden rounded-[18px] p-8 text-center">
        <span className="topline" />
        <span className="tag-index num mx-auto flex">۴۰۴</span>
        <h1 className="mt-5 text-[1.35rem] font-semibold text-soft">این صفحه پیدا نشد</h1>
        <p className="mt-3 text-[0.85rem] leading-7 text-platinum/62">
          نشانی واردشده وجود ندارد یا جابه‌جا شده است. از صفحهٔ اصلی می‌توانید بازار زنده و تحلیل‌ها را
          ببینید.
        </p>
        <Link href="/" className="btn-gold mt-6 inline-flex">
          بازگشت به خانه
          <ArrowLeft className="h-4 w-4" />
        </Link>
      </div>
    </main>
  );
}
