const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => FA_DIGITS[Number(digit)]);
}

const tomanFormatter = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 0,
});

const usdFormatter = new Intl.NumberFormat("fa-IR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactFormatter = new Intl.NumberFormat("fa-IR", {
  maximumFractionDigits: 1,
});

export function formatToman(value: number): string {
  return tomanFormatter.format(Math.round(value));
}

export function formatUsd(value: number): string {
  return usdFormatter.format(value);
}

export function formatValue(value: number, unit: "toman" | "usd"): string {
  return unit === "usd" ? formatUsd(value) : formatToman(value);
}

export function formatCompact(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000_000) return `${compactFormatter.format(value / 1_000_000_000)} میلیارد`;
  if (abs >= 1_000_000) return `${compactFormatter.format(value / 1_000_000)} میلیون`;
  if (abs >= 1_000) return `${compactFormatter.format(value / 1_000)} هزار`;
  return compactFormatter.format(value);
}

export function formatPercent(value: number, withSign = true): string {
  const sign = withSign && value > 0 ? "+" : "";
  return toPersianDigits(`${sign}${value.toFixed(2)}`) + "٪";
}

export function formatSigned(value: number): string {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return sign + formatToman(Math.abs(value));
}

const timeFormatter = new Intl.DateTimeFormat("fa-IR", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Asia/Tehran",
});

const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Tehran",
});

const dateLongFormatter = new Intl.DateTimeFormat("fa-IR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Tehran",
});

export function formatClock(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return timeFormatter.format(date);
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return dateFormatter.format(date);
}

export function formatDateLong(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return dateLongFormatter.format(date);
}

export function formatRelative(iso: string | null): string {
  if (!iso) return "زمان نامشخص";
  const diff = Date.now() - Date.parse(iso);
  if (Number.isNaN(diff)) return "زمان نامشخص";
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "همین حالا";
  if (minutes < 60) return `${toPersianDigits(minutes)} دقیقه پیش`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${toPersianDigits(hours)} ساعت پیش`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${toPersianDigits(days)} روز پیش`;
  return formatDate(iso);
}

export function formatWeight(grams: number): string {
  return `${toPersianDigits(grams.toLocaleString("en-US", { maximumFractionDigits: 3 }))} گرم`;
}
