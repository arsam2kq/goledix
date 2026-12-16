import type { Metadata, Viewport } from "next";
import "@fontsource-variable/vazirmatn";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  alternates: { canonical: "/" },
  title: "گلدیکس | پلتفرم هوشمند بازار طلا و فلزات گران‌بها",
  description:
    "قیمت لحظه‌ای طلا، سکه و ارز با داده‌های واقعی بازار؛ تحلیل تکنیکال، ماشین‌حساب حرفه‌ای طلا و اخبار اقتصادی در یک تجربهٔ سه‌بعدی.",
  keywords: [
    "قیمت طلا",
    "طلای ۱۸ عیار",
    "سکه",
    "قیمت دلار",
    "تحلیل بازار طلا",
    "ماشین حساب طلا",
  ],
  authors: [{ name: "GOLEDIX" }],
  openGraph: {
    title: "گلدیکس | پلتفرم هوشمند بازار طلا",
    description:
      "بازار طلا، ارز و فلزات گران‌بها در یک محیط سه‌بعدی سینمایی با دادهٔ زندهٔ بازار.",
    type: "website",
    locale: "fa_IR",
    siteName: "GOLEDIX",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "گلدیکس — پلتفرم سه‌بعدی بازار طلا و فلزات گران‌بها",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "گلدیکس | پلتفرم هوشمند بازار طلا",
    description: "بازار طلا، ارز و فلزات گران‌بها در یک محیط سه‌بعدی سینمایی با دادهٔ زندهٔ بازار.",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#050608",
  colorScheme: "dark",
};

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${BASE_URL}/#organization`,
      name: "GOLEDIX",
      alternateName: "گلدیکس",
      url: BASE_URL,
      logo: `${BASE_URL}/icon.svg`,
      description: "پلتفرم تحلیل بازار طلا، سکه، ارز و فلزات گران‌بها با داده‌های واقعی بازار ایران و جهان.",
    },
    {
      "@type": "WebSite",
      "@id": `${BASE_URL}/#website`,
      name: "گلدیکس",
      url: BASE_URL,
      inLanguage: "fa-IR",
      publisher: { "@id": `${BASE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen bg-obsidian antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[200] focus:rounded-[12px] focus:border focus:border-gold/40 focus:bg-obsidian focus:px-4 focus:py-2 focus:text-sm focus:text-champagne"
        >
          رفتن به محتوای اصلی
        </a>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
