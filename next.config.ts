import type { NextConfig } from "next";

// `GITHUB_PAGES=1` builds a static export for https://arsam2kq.github.io/goledix/
// (GitHub Pages cannot run the /api routes, so the build reads JSON snapshots
// from /data instead). Without the flag everything behaves like before.
const isPages = process.env.GITHUB_PAGES === "1";
const basePath = isPages ? "/goledix" : "";
const defaultSiteUrl = isPages ? "https://arsam2kq.github.io/goledix" : "http://localhost:3000";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_DATA_MODE: isPages ? "static" : "api",
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || defaultSiteUrl,
  },
  ...(isPages
    ? {
        output: "export" as const,
        basePath,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: [
                { key: "X-Content-Type-Options", value: "nosniff" },
                { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                { key: "X-DNS-Prefetch-Control", value: "on" },
                { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
              ],
            },
          ];
        },
      }),
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;
