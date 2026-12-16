"use client";

import { Aperture, Layers, Orbit } from "lucide-react";
import { Parallax, Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Spotlight } from "@/components/ui/Spotlight";
import { TiltCard } from "@/components/ui/TiltCard";

const FEATURES = [
  {
    icon: Orbit,
    title: "محیط سه‌بعدی پیوسته",
    body: "دوربین در طول صفحه حرکت می‌کند و هر بخش، یک محیط تازه با نور و عمق مخصوص خود را باز می‌کند.",
    index: "۰۱",
  },
  {
    icon: Aperture,
    title: "متریال فیزیکی طلا",
    body: "بازتاب‌های واقعی، زبری کنترل‌شده و نورپردازی استودیویی؛ طلا همان‌طور که در واقعیت دیده می‌شود.",
    index: "۰۲",
  },
  {
    icon: Layers,
    title: "داده در بستر زمان",
    body: "هر عدد روی صفحه به یک منبع واقعی وصل است؛ تاریخ، ساعت و منبع داده همیشه در دسترس‌اند.",
    index: "۰۳",
  },
];

export function Showcase() {
  return (
    <section id="showcase" className="relative min-h-[100svh] scroll-mt-24 py-24 lg:py-32">
      <span className="section-edge" aria-hidden />
      <div className="section-shell relative z-10">
        <div className="grid gap-16 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
          <div>
            <SectionHeading
              index="۰۱"
              eyebrow="تجربهٔ سه‌بعدی"
              meta="EXPERIENCE · WEBGL"
              title={
                <>
                  محیطی که بازار را
                  <span className="gold-text"> لمس‌کردنی </span>
                  می‌کند
                </>
              }
              description="ما داشبورد مسطح نساختیم. کل صفحه یک صحنهٔ سینمایی است: نور، فلز، سایه و حرکت — همه در خدمت خوانایی داده."
            />

            <div className="mt-12 flex flex-col gap-4">
              {FEATURES.map((feature, index) => (
                <Reveal key={feature.title} delay={index * 0.08} y={30}>
                  <div className="panel-hover group relative flex items-start gap-4 overflow-hidden rounded-[18px] border border-white/[0.08] bg-gradient-to-b from-white/[0.045] to-white/[0.012] p-5 hover:border-gold/25 hover:bg-white/[0.05]">
                    <Spotlight />
                    <span
                      aria-hidden
                      className="pointer-events-none absolute -bottom-6 left-1 select-none text-[4.6rem] font-semibold leading-none text-white/[0.03] transition-colors duration-500 group-hover:text-gold/[0.07]"
                    >
                      {feature.index}
                    </span>
                    <span className="relative mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] border border-gold/25 bg-gradient-to-b from-gold/[0.22] to-gold/[0.04] text-champagne shadow-[inset_0_1px_0_rgba(255,246,214,0.35),0_10px_24px_-14px_rgba(212,175,55,0.8)] transition-all duration-500 group-hover:scale-105 group-hover:border-gold/45 group-hover:shadow-[inset_0_1px_0_rgba(255,246,214,0.45),0_0_26px_-6px_rgba(212,175,55,0.85)]">
                      <feature.icon className="h-4 w-4" />
                    </span>
                    <div className="relative flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="text-[1.02rem] font-medium leading-[1.7] text-soft/92">{feature.title}</h3>
                        <span className="num shrink-0 rounded-full border border-white/8 bg-white/[0.03] px-2 py-0.5 text-[0.68rem] text-platinum/46 transition-colors duration-500 group-hover:border-gold/30 group-hover:text-champagne/80">
                          {feature.index}
                        </span>
                      </div>
                      <p className="mt-2 text-[0.88rem] leading-7 text-platinum/55">{feature.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="relative flex flex-col items-center gap-4 sm:block sm:min-h-[420px] lg:min-h-[620px]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 hidden items-center justify-center sm:flex"
            >
              <span className="h-[360px] w-[360px] rounded-full border border-gold/[0.12] sm:h-[480px] sm:w-[480px]" />
              <span className="absolute h-[240px] w-[240px] rounded-full border border-white/[0.07]" />
              <span className="absolute h-[340px] w-[340px] rounded-full bg-[radial-gradient(closest-side,rgba(212,175,55,0.1),transparent_72%)] blur-2xl" />
              <span className="absolute flex h-24 w-24 items-center justify-center rounded-full border border-gold/20 bg-obsidian/45 backdrop-blur-md">
                <span className="absolute -inset-1 rounded-full bg-[conic-gradient(from_0deg,transparent,rgba(232,205,135,0.45),transparent_38%)] [animation:slow-spin_9s_linear_infinite]" />
                <span className="absolute inset-0 rounded-full bg-obsidian/80" />
                <svg viewBox="0 0 24 24" className="relative h-7 w-7">
                  <defs>
                    <linearGradient id="showcase-gold" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#f8ecc9" />
                      <stop offset="55%" stopColor="#d4af37" />
                      <stop offset="100%" stopColor="#a9822a" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M3 8.5 6.2 15h11.6L21 8.5 18 5H6L3 8.5Z"
                    fill="url(#showcase-gold)"
                    stroke="rgba(255,255,255,0.32)"
                    strokeWidth="0.6"
                  />
                </svg>
              </span>
            </div>
            <Parallax
              speed={0.14}
              className="relative flex w-full flex-col items-center gap-4 sm:absolute sm:inset-0 sm:block sm:w-auto"
            >
              <div className="relative flex justify-center sm:absolute sm:inset-x-0 sm:top-[6%]">
                <Reveal y={40} delay={0.1}>
                  <div className="[animation:float-slow_9s_ease-in-out_infinite]">
                  <TiltCard className="relative rounded-[18px]" intensity={8} glare={false}>
                    <div className="glass edge-gold relative w-[240px] rounded-[18px] p-5 sm:w-[280px]">
                      <span className="topline" />
                      <Spotlight />
                      <span className="text-[0.72rem] tracking-[0.22em] text-platinum/46">
                        RENDER PIPELINE
                      </span>
                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="num text-2xl font-semibold text-soft">PBR</span>
                        <span className="text-[0.76rem] text-platinum/50">Metal / Gold 999.9</span>
                      </div>
                      <div className="mt-4 space-y-2">
                        {[
                          ["Metalness", 100],
                          ["Roughness", 18],
                          ["Env Intensity", 62],
                        ].map(([label, value]) => (
                          <div key={label as string} className="flex items-center gap-2">
                            <span className="w-24 text-[0.7rem] text-platinum/46">{label}</span>
                            <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/8">
                              <span
                                className="block h-full rounded-full bg-gradient-to-l from-champagne to-gold/50"
                                style={{ width: `${value}%` }}
                              />
                            </span>
                            <span className="num w-8 text-left text-[0.68rem] text-platinum/55">
                              {value}٪
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </TiltCard>
                  </div>
                </Reveal>
              </div>

              <div className="relative self-end sm:absolute sm:bottom-[16%] sm:right-[4%]">
                <Reveal y={40} delay={0.2}>
                  <div className="[animation:float-slow_9s_ease-in-out_infinite] [animation-delay:-3s]">
                  <TiltCard className="relative rounded-[18px]" intensity={8} glare={false}>
                  <div className="glass w-[210px] rounded-[18px] p-4 transition-shadow duration-500 hover:shadow-[0_30px_70px_-40px_rgba(212,175,55,0.55)]">
                    <span className="topline" />
                    <Spotlight />
                    <div className="flex items-center gap-2 text-[0.72rem] text-platinum/50">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                      WebGL · 60 FPS
                    </div>
                    <div className="mt-3 flex items-end gap-1">
                      {[38, 52, 44, 66, 58, 72, 64, 80, 70, 88].map((height, index) => (
                        <span
                          key={index}
                          className="w-2 rounded-sm bg-gradient-to-t from-gold/25 to-champagne/80"
                          style={{ height: `${height * 0.5}px` }}
                        />
                      ))}
                    </div>
                    <p className="mt-3 text-[0.74rem] leading-5 text-platinum/46">
                      رندر تطبیقی؛ کیفیت بر اساس توان دستگاه تنظیم می‌شود.
                    </p>
                  </div>
                  </TiltCard>
                  </div>
                </Reveal>
              </div>

              <div className="relative self-start sm:absolute sm:bottom-[2%] sm:left-[2%]">
                <Reveal y={40} delay={0.28}>
                  <div className="[animation:float-slow_9s_ease-in-out_infinite] [animation-delay:-6s]">
                  <TiltCard className="relative rounded-[18px]" intensity={8} glare={false}>
                  <div className="glass w-[190px] rounded-[18px] p-4 transition-shadow duration-500 hover:shadow-[0_30px_70px_-40px_rgba(212,175,55,0.55)]">
                    <span className="topline" />
                    <Spotlight />
                    <span className="text-[0.7rem] tracking-[0.18em] text-platinum/46">
                      CAMERA PATH
                    </span>
                    <svg viewBox="0 0 160 60" className="mt-3 w-full">
                      <path
                        d="M4 50 C 40 50, 46 12, 78 12 S 120 44, 156 22"
                        fill="none"
                        stroke="url(#cam-grad)"
                        strokeWidth="1.4"
                        strokeDasharray="4 4"
                      />
                      <defs>
                        <linearGradient id="cam-grad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#d4af37" stopOpacity="0.2" />
                          <stop offset="60%" stopColor="#e8cd87" />
                          <stop offset="100%" stopColor="#dde1e8" stopOpacity="0.5" />
                        </linearGradient>
                      </defs>
                      <circle cx="78" cy="12" r="3" fill="#e8cd87" />
                      <circle cx="4" cy="50" r="2.5" fill="#d4af37" opacity="0.6" />
                      <circle cx="156" cy="22" r="2.5" fill="#dde1e8" opacity="0.5" />
                    </svg>
                  </div>
                  </TiltCard>
                  </div>
                </Reveal>
              </div>
            </Parallax>
          </div>
        </div>
      </div>
    </section>
  );
}
