import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "گلدیکس | پلتفرم هوشمند بازار طلا و فلزات گران‌بها",
    short_name: "گلدیکس",
    description:
      "قیمت لحظه‌ای طلا، سکه و ارز با داده‌های واقعی بازار، تحلیل تکنیکال و ماشین‌حساب حرفه‌ای طلا.",
    start_url: "/",
    display: "standalone",
    background_color: "#050608",
    theme_color: "#050608",
    lang: "fa",
    dir: "rtl",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
