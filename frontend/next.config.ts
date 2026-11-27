import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Next.js menyisipkan inline script, jadi 'unsafe-inline' diperlukan. Mode dev
// juga memakai eval dan websocket untuk HMR.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  // Indikator dev dimatikan agar tidak menutupi tombol di navbar kanan atas.
  devIndicators: false,
  // Output mandiri agar image Docker hanya membawa file yang dibutuhkan.
  output: "standalone",
  // Seluruh halaman bergantung pada sesi pengguna (cookie), sehingga tidak ada
  // konten yang layak di-prerender statis. Cache Components dimatikan agar
  // routing tetap sederhana dan setiap request dirender sesuai sesi.
  cacheComponents: false,
  // Build pada mesin kecil/volume lambat lebih stabil dengan worker terbatas.
  experimental: {
    cpus: Number(process.env.NEXT_BUILD_CPUS ?? 4),
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy,
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains",
          },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
