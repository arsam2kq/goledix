"use client";

import { useMemo, useState } from "react";
import { Calculator as CalculatorIcon, RotateCcw, ShieldCheck } from "lucide-react";
import { useMarket } from "@/store/useMarket";
import { formatPercent, formatToman, toPersianDigits } from "@/lib/format";
import { CountUp } from "@/components/ui/CountUp";
import { DataBadge } from "@/components/ui/DataBadge";
import { Reveal } from "@/components/ui/Reveal";
import { Spotlight } from "@/components/ui/Spotlight";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SectionScrim } from "@/components/ui/SectionScrim";

type FieldProps = {
  label: string;
  suffix?: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
};

function NumberField({
  label,
  suffix,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  hint,
}: FieldProps) {
  const pct = max > min ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : 0;

  return (
    <label className="group flex flex-col gap-2">
      <span className="flex items-center justify-between gap-2 text-[0.78rem] text-platinum/60">
        <span className="flex items-baseline gap-2">
          <span>{label}</span>
          {hint ? <span className="text-[0.68rem] text-platinum/38">{hint}</span> : null}
        </span>
        <span className="num shrink-0 rounded-full border border-gold/22 bg-gold/[0.07] px-2 py-0.5 text-[0.7rem] text-champagne/90">
          {toPersianDigits(value)}
          {suffix ? (suffix === "٪" ? "٪" : ` ${suffix}`) : ""}
        </span>
      </span>
      <div className="relative flex items-center gap-3 rounded-[12px] border border-white/10 bg-gradient-to-b from-white/[0.05] to-white/[0.012] px-3.5 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.07),inset_0_-1px_0_rgba(0,0,0,0.3)] transition-all duration-300 focus-within:border-gold/45 focus-within:bg-gold/[0.05] focus-within:shadow-[0_0_0_3px_rgba(212,175,55,0.1),inset_0_1px_0_rgba(255,255,255,0.12)]">
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(event) => onChange(Number(event.target.value))}
          className="num w-full bg-transparent text-[1rem] text-soft outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        />
        {suffix ? <span className="shrink-0 text-[0.76rem] text-platinum/46">{suffix}</span> : null}
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-0.5 w-full cursor-pointer"
        aria-label={label}
        style={{ "--pct": `${pct}` } as React.CSSProperties}
      />
    </label>
  );
}

function ResultRow({
  label,
  value,
  unit = "تومان",
  strong = false,
  tone,
}: {
  label: string;
  value: number;
  unit?: string;
  strong?: boolean;
  tone?: "up" | "down";
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/5 py-2.5 last:border-b-0">
      <span className={`text-[0.8rem] ${strong ? "text-soft/85" : "text-platinum/55"}`}>{label}</span>
      <span className="flex items-baseline gap-1.5">
        <CountUp
          value={value}
          format={formatToman}
          className={`num ${strong ? "text-[1.02rem] font-semibold" : "text-[0.9rem]"} ${
            tone === "up" ? "text-emerald-300" : tone === "down" ? "text-rose-300" : "text-soft/90"
          }`}
        />
        <span className="text-[0.68rem] text-platinum/42">{unit}</span>
      </span>
    </div>
  );
}

export function GoldCalculator() {
  const snapshot = useMarket((state) => state.snapshot);
  const error = useMarket((state) => state.error);

  const [karat, setKarat] = useState<18 | 24>(18);
  const [weight, setWeight] = useState(10);
  const [making, setMaking] = useState(12);
  const [profit, setProfit] = useState(7);
  const [tax, setTax] = useState(9);
  const [sellFee, setSellFee] = useState(1.5);
  const [buyPrice, setBuyPrice] = useState<number>(0);

  const quote = snapshot?.quotes[karat === 18 ? "geram18" : "geram24"] ?? null;
  const pricePerGram = quote?.value ?? 0;

  const result = useMemo(() => {
    const base = pricePerGram * weight;
    const makingAmount = (base * making) / 100;
    const profitAmount = ((base + makingAmount) * profit) / 100;
    const taxAmount = ((base + makingAmount + profitAmount) * tax) / 100;
    const buyTotal = base + makingAmount + profitAmount + taxAmount;
    const sellTotal = pricePerGram * weight * (1 - sellFee / 100);
    const costBasis = buyPrice > 0 ? buyPrice * weight : buyTotal;
    const pl = sellTotal - costBasis;
    const plPct = costBasis > 0 ? (pl / costBasis) * 100 : 0;
    return { base, makingAmount, profitAmount, taxAmount, buyTotal, sellTotal, pl, plPct, costBasis };
  }, [buyPrice, making, pricePerGram, profit, sellFee, tax, weight]);

  const reset = () => {
    setKarat(18);
    setWeight(10);
    setMaking(12);
    setProfit(7);
    setTax(9);
    setSellFee(1.5);
    setBuyPrice(0);
  };

  const composition = useMemo(() => {
    const total = result.buyTotal || 1;
    return [
      { label: "ارزش طلا", value: result.base, color: "#d4af37" },
      { label: "اجرت ساخت", value: result.makingAmount, color: "#e8cd87" },
      { label: "سود فروشنده", value: result.profitAmount, color: "#a7b6d8" },
      { label: "مالیات", value: result.taxAmount, color: "#dde1e8" },
    ].map((row) => ({ ...row, pct: (row.value / total) * 100 }));
  }, [result]);

  return (
    <section id="calculator" className="relative scroll-mt-24 py-24 lg:py-32">
      <span className="section-edge" aria-hidden />
      <SectionScrim />
      <div className="section-shell relative z-10">
        <SectionHeading
          index="۰۴"
          eyebrow="ماشین‌حساب حرفه‌ای طلا"
          meta="MAKING · TAX · P&L"
          title={
            <>
              قیمت واقعی خرید و فروش را
              <span className="gold-text"> دقیق </span>
              بدانید
            </>
          }
          description="اجرت ساخت، سود فروشنده، مالیات و کارمزد فروش را وارد کنید؛ نتیجه بر پایهٔ قیمت لحظه‌ای بازار محاسبه می‌شود."
        />

        <div className="mt-10 grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <Reveal y={40}>
            <div className="panel panel-hover edge-gold relative h-full overflow-hidden rounded-[18px] p-6 sm:p-7">
              <span className="topline" />
              <Spotlight />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[0.8rem] text-platinum/62">
                  <CalculatorIcon className="h-4 w-4 text-gold/80" />
                  پارامترهای معامله
                </div>
                <button
                  type="button"
                  onClick={reset}
                  className="flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[0.72rem] text-platinum/55 transition-colors hover:text-soft"
                >
                  <RotateCcw className="h-3 w-3" />
                  بازنشانی
                </button>
              </div>

              <div className="mt-5 flex items-center gap-2">
                {[18, 24].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setKarat(option as 18 | 24)}
                    aria-pressed={karat === option}
                    className={`relative flex-1 overflow-hidden rounded-[12px] border px-4 py-3 text-center transition-all duration-300 ${
                      karat === option
                        ? "border-gold/45 bg-gradient-to-b from-gold/[0.16] to-gold/[0.03] text-soft shadow-[inset_0_1px_0_rgba(255,246,214,0.28),0_16px_40px_-24px_rgba(212,175,55,0.9)]"
                        : "border-white/8 bg-white/[0.02] text-platinum/55 hover:border-white/15 hover:bg-white/[0.04]"
                    }`}
                  >
                    {karat === option ? <span className="topline" /> : null}
                    <span className="block text-[0.94rem] font-medium">{toPersianDigits(option)} عیار</span>
                    <span className="num mt-1 block text-[0.74rem] text-platinum/50">
                      {snapshot
                        ? `${formatToman(
                            snapshot.quotes[option === 18 ? "geram18" : "geram24"]?.value ?? 0,
                          )} تومان/گرم`
                        : "—"}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5">
                <span className="me-1 text-[0.72rem] text-platinum/42">وزن سریع:</span>
                {[1, 5, 10, 20, 50].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setWeight(option)}
                    aria-pressed={weight === option}
                    className={`chip ${weight === option ? "chip-active" : ""}`}
                  >
                    {toPersianDigits(option)} گرم
                  </button>
                ))}
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <NumberField
                  label="وزن طلا"
                  suffix="گرم"
                  value={weight}
                  onChange={setWeight}
                  min={0.1}
                  max={500}
                  step={0.1}
                />
                <NumberField
                  label="اجرت ساخت"
                  suffix="٪"
                  value={making}
                  onChange={setMaking}
                  min={0}
                  max={40}
                  step={0.5}
                  hint="درصدی از ارزش طلا"
                />
                <NumberField
                  label="سود فروشنده"
                  suffix="٪"
                  value={profit}
                  onChange={setProfit}
                  min={0}
                  max={30}
                  step={0.5}
                />
                <NumberField
                  label="مالیات ارزش افزوده"
                  suffix="٪"
                  value={tax}
                  onChange={setTax}
                  min={0}
                  max={20}
                  step={0.5}
                />
                <NumberField
                  label="کارمزد فروش"
                  suffix="٪"
                  value={sellFee}
                  onChange={setSellFee}
                  min={0}
                  max={10}
                  step={0.1}
                />
                <NumberField
                  label="قیمت خرید هر گرم (اختیاری)"
                  suffix="تومان"
                  value={buyPrice}
                  onChange={setBuyPrice}
                  min={0}
                  max={100000000}
                  step={10000}
                  hint="برای محاسبهٔ سود و زیان"
                />
              </div>

              <div className="mt-5 flex items-start gap-2 rounded-[12px] border border-white/6 bg-white/[0.02] p-3 text-[0.72rem] leading-6 text-platinum/46">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold/60" />
                محاسبات شفاف است: ارزش طلا ← اجرت ساخت ← سود ← مالیات. قوانین مالیاتی مصنوعات طلا
                ممکن است تغییر کند؛ نرخ را متناسب با فاکتور خود تنظیم کنید.
              </div>
            </div>
          </Reveal>

          <Reveal y={40} delay={0.08}>
            <div className="panel panel-ticks relative flex h-full flex-col overflow-hidden rounded-[18px] p-6 sm:p-7">
              <div className="pointer-events-none absolute -left-16 -top-20 h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.18),transparent_70%)]" />
              <Spotlight />

              <div className="flex items-center justify-between">
                <span className="text-[0.8rem] text-platinum/62">نتیجهٔ محاسبه</span>
                <DataBadge snapshot={snapshot} error={error} compact />
              </div>

              <div className="mt-5 rounded-[14px] border border-gold/20 bg-gradient-to-b from-gold/[0.09] to-transparent p-5">
                <div className="text-[0.76rem] text-platinum/55">مبلغ نهایی خرید</div>
                <div className="mt-2 flex items-baseline gap-2">
                  <CountUp
                    value={result.buyTotal}
                    format={formatToman}
                    className="price num text-[clamp(1.7rem,4vw,2.4rem)] font-semibold leading-none"
                  />
                  <span className="text-[0.78rem] text-platinum/50">تومان</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-[0.74rem] text-platinum/46">
                  <span>
                    {toPersianDigits(weight)} گرم · {toPersianDigits(karat)} عیار
                  </span>
                  <span className="num">هر گرم {formatToman(pricePerGram)} تومان</span>
                </div>
              </div>

              <div className="mt-3 rounded-[12px] border border-white/6 bg-white/[0.02] p-3.5">
                <div className="flex items-center justify-between text-[0.7rem] text-platinum/46">
                  <span>ترکیب هزینهٔ خرید</span>
                  <span className="num text-platinum/38">۱۰۰٪</span>
                </div>
                <div className="mt-3 flex items-center gap-4">
                  <div className="relative h-[88px] w-[88px] shrink-0">
                    <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke="rgba(255,255,255,0.06)"
                        strokeWidth="12"
                      />
                      {composition.map((row, index) => {
                        const circumference = 2 * Math.PI * 38;
                        const dash = (row.pct / 100) * circumference;
                        const offset = composition
                          .slice(0, index)
                          .reduce((acc, item) => acc + (item.pct / 100) * circumference, 0);
                        return (
                          <circle
                            key={row.label}
                            cx="50"
                            cy="50"
                            r="38"
                            fill="none"
                            stroke={row.color}
                            strokeWidth="12"
                            strokeDasharray={`${dash.toFixed(2)} ${(circumference - dash).toFixed(2)}`}
                            strokeDashoffset={-offset}
                            className="transition-all duration-700 ease-out"
                          />
                        );
                      })}
                    </svg>
                    <span className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="num text-[0.82rem] font-semibold leading-none text-soft/90">
                        {toPersianDigits(weight)}
                      </span>
                      <span className="mt-1 text-[0.6rem] text-platinum/45">
                        گرم · {toPersianDigits(karat)} عیار
                      </span>
                    </span>
                  </div>
                  <div className="grid flex-1 grid-cols-1 gap-y-1.5">
                    {composition.map((row) => (
                      <span
                        key={row.label}
                        className="flex items-center gap-2 text-[0.7rem] text-platinum/52"
                      >
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ background: row.color }}
                        />
                        <span>{row.label}</span>
                        <span className="num ms-auto text-platinum/80">
                          {toPersianDigits(row.pct.toFixed(1))}٪
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex-1">
                <ResultRow label="ارزش خالص طلا" value={result.base} />
                <ResultRow label={`اجرت ساخت (${toPersianDigits(making)}٪)`} value={result.makingAmount} />
                <ResultRow label={`سود فروشنده (${toPersianDigits(profit)}٪)`} value={result.profitAmount} />
                <ResultRow label={`مالیات (${toPersianDigits(tax)}٪)`} value={result.taxAmount} />
                <ResultRow label="قیمت فروش تخمینی" value={result.sellTotal} strong />
                <ResultRow
                  label={buyPrice > 0 ? "سود / زیان نسبت به خرید" : "سود / زیان نسبت به قیمت فعلی"}
                  value={result.pl}
                  strong
                  tone={result.pl >= 0 ? "up" : "down"}
                />
              </div>

              <div className="mt-4 flex items-center justify-between rounded-[12px] border border-white/6 bg-white/[0.02] px-3.5 py-2.5">
                <span className="text-[0.74rem] text-platinum/46">بازدهی تخمینی</span>
                <span
                  className={`num text-[0.8rem] ${
                    result.plPct >= 0 ? "text-emerald-300" : "text-rose-300"
                  }`}
                >
                  {pricePerGram
                    ? `${result.plPct >= 0 ? "▲" : "▼"} ${formatPercent(result.plPct)}`
                    : "—"}
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
