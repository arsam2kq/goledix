# GOLEDIX — پلتفرم سه‌بعدی بازار طلا و فلزات گران‌بها

تجربهٔ تعاملی و سینمایی از قیمت لحظه‌ای طلا، سکه، ارز و فلزات گران‌بها؛ کاملاً فارسی، RTL،
با داده‌های واقعی بازار (بدون هیچ داده‌ی ساختگی یا شبیه‌سازی‌شده) و نمایش شفاف منبع و زمان داده.

## استک

- Next.js 16 (App Router, Turbopack) · React 19 · TypeScript
- Three.js + React Three Fiber + Drei + postprocessing (بلوم، DOF، vignette)
- GSAP + ScrollTrigger · Framer Motion · Lenis (اسکرول نرم)
- Tailwind CSS v4 (`@theme` design tokens) · Vazirmatn (فونت فارسی)
- TradingView Lightweight Charts (نمودار OHLCV)
- Zustand (state) · Lucide (آیکون)

## اجرا

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # بیلد پروداکشن
npm start          # اجرای بیلد
npm run typecheck  # بررسی تایپ‌ها
```

### متغیرهای محیطی

```
NEXT_PUBLIC_SITE_URL=https://example.com   # اختیاری؛ برای canonical، sitemap و robots
```

اگر تنظیم نشود، `http://localhost:3000` استفاده می‌شود (بدون دامنه‌ی ساختگی).

## منابع دادهٔ واقعی

| مسیر | منبع | کش |
| --- | --- | --- |
| `/api/market` | TGJU (`call1.tgju.org/ajax.json`) — ریال به تومان تبدیل می‌شود | ۱۲ ثانیه |
| `/api/history` | TGJU (تاریخچه) + Yahoo Finance (`GC=F`) | ۸ دقیقه |
| `/api/news` | فید RSS رسانه‌های فارسی (ایسنا، دنیای اقتصاد، مهر، خبرآنلاین) | ۸ دقیقه |

قیمت‌ها هر ۱۲ ثانیه به‌روزرسانی می‌شوند؛ زمان آخرین به‌روزرسانی و نام منبع در UI نمایش داده می‌شود
و در صورت خطا، حالت خطای صریح با امکان تلاش دوباره ارائه می‌گردد.

## معماری

```
src/app/            layout (metadata + JSON-LD)، page، globals.css، icon/robots/sitemap/manifest
src/app/api/        market · history · news
src/components/     Nav · Preloader · ScrollProgress · ActiveSectionTracker · SmoothScroll · MarketProvider · BackToTop
src/components/three/  SceneRoot · World · GoldBar · Floor · Rings · Sculptures · Waves
                       LightShafts · MoodLighting · Particles · CameraRig · Effects · PerfGuard · LazyScene
src/components/sections/  Hero · Showcase · Dashboard · Analytics · Calculator · Manifesto · News · CtaBand · Footer
src/components/ui/  Reveal/Parallax · PointerParallax · TiltCard · Spotlight · Sparkline · CountUp
                    SectionHeading · SectionRail · LiveDot · DataBadge · SectionScrim
src/lib/            market.ts (fetch + cache + نرمال‌سازی) · format.ts (اعداد/تاریخ فارسی) · types.ts
src/store/          useMarket · useScene · useNav
```

## زبان طراحی

| توکن | مقدار | کاربرد |
| --- | --- | --- |
| `obsidian` | `#050608` | پس‌زمینهٔ پایه |
| `navy` | `#0B1020` | لایه‌های میانی |
| `gold` | `#D4AF37` | اکسنت اصلی |
| `champagne` | `#E8CD87` | اکسنت روشن |
| `platinum` | `#DDE1E8` | متن ثانویه |
| `soft` | `#F8F7F2` | متن اصلی |
| `ice` | `#A7B6D8` | اکسنت سرد |

- شعاع‌ها: کارت بیرونی `18px` (`--radius-panel`)، اجزای داخلی `12px` (`--radius-inner`)، پیل‌ها `999px`.
- سطوح: `.glass` (هیرو و کارت‌های شناور)، `.panel` + `.panel-grid` + `.panel-ticks` (سطح داده)،
  `.topline` (خط نور بالای کارت‌های کانونی)، `.aurora` (واش محیطی)، `.grid-lines` (گرید فنی سراسری).

## دسترس‌پذیری و کارایی

- کل سایت RTL با اعداد و تاریخ فارسی؛ اعداد tabular.
- حالا `:focus-visible` طلایی برای همهٔ کنترل‌ها، `aria-pressed` روی سوییچ‌ها،
  `aria-current` روی ناوبری فعال (نوار کنار صفحه + نویگیشن).
- لینک «رفتن به محتوای اصلی» (skip link) در ابتدای صفحه؛ منوی موبایل با `aria-expanded`،
  بستن با `Escape`، قفل اسکرول بدنه و بازگشت فوکوس به دکمهٔ منو.
- احترام به `prefers-reduced-motion` در انیمیشن‌ها، پارالاکس و رندر سه‌بعدی.
- رندر سه‌بعدی با dpr تطبیقی و `PerfGuard` (کیفیت پایین → بالا فقط در دستگاه‌های توانمند و بدون لمس).
- بارگذاری تنبل صحنهٔ سه‌بعدی (`LazyScene`) و ساخت تکسچر حکاکی شمش، هنگام اجرا (بدون asset سنگین).
- هدرهای امنیتی و `poweredByHeader: false` در `next.config.ts`.

## صفحات سیستمی و اشتراک‌گذاری

- `error.tsx` — مرز خطا با دکمهٔ «تلاش دوباره» (`retry` در Next 16).
- `not-found.tsx` — صفحهٔ ۴۰۴ فارسی و هم‌خانواده با زبان طراحی سایت.
- `loading.tsx` — حالت بارگذاری برندشده.
- `public/og.png` — تصویر Open Graph واقعی ۱۲۰۰×۶۳۰ با فونت Vazirmatn
  (بازتولید با `node .qa/og.mjs`)، به‌همراه `twitter:card = summary_large_image`.
