import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "گلدیکس | پلتفرم هوشمند بازار طلا و فلزات گران‌بها",
    short_name: "گلدیکس",
    description:
      "قیمت لحظه‌ای طلا، سکه و ارز با داده‌های واقعی بازار، تحلیل تکنیکال و ماشین‌حساب حرفه‌ای طلا.",
    start_url: `${BASE}/`,
    display: "standalone",
    background_color: "#050608",
    theme_color: "#050608",
    lang: "fa",
    dir: "rtl",
    icons: [
      { src: `${BASE}/icon.svg`, sizes: "any", type: "image/svg+xml" },
    ],
  };
}
