import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Pages are static, so scripts cannot carry a per-request nonce and
// 'unsafe-inline' is needed for Next.js bootstrap code. React escapes all text
// from the content file, and every other source is limited to this origin.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  turbopack: { root: import.meta.dirname },
  poweredByHeader: false,
  agentRules: false,
  // The development badge would cover a tab of the bottom bar.
  devIndicators: false,
  // It loads data files that sit beside its code, which does not work inside a bundle.
  serverExternalPackages: ["fontkit"],
  // The content file is read while pages are built and rebuilt, so it goes with the server.
  outputFileTracingIncludes: { "/**": ["./content/portfolio.json"] },
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;
