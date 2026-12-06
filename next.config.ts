import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "16mb",
    },
  },
  serverExternalPackages: ["pdfjs-dist", "@napi-rs/canvas"],
  outputFileTracingIncludes: {
    "/admin/tanulmanyok": [
      "./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs",
    ],
    "/biblia/**": ["./data/bible/karoli-1908-reader.json.gz"],
    "/api/bible/passage": ["./data/bible/karoli-1908-reader.json.gz"],
    "/sitemap.xml": ["./data/bible/karoli-1908-reader.json.gz"],
  },
  async redirects() {
    return [
      { source: "/studies", destination: "/tanulmanyok", permanent: true },
      { source: "/kviz", destination: "/", permanent: true },
      { source: "/husvet", destination: "/", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/studies/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
