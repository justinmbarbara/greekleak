import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";
// Only when an AdSense client id is configured do we allow Google's ad domains.
const adsense = Boolean(process.env.NEXT_PUBLIC_ADSENSE_CLIENT);
const adScript = adsense ? " https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.doubleclick.net https://*.adtrafficquality.google" : "";
const adFrame = adsense ? " https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.adtrafficquality.google" : "";

// CSP without nonces: nonce-based CSP is incompatible with Partial Prerendering
// (see node_modules/next/dist/docs/app/guides/content-security-policy.md).
// XSS defense relies primarily on never rendering user text as HTML; this
// policy still blocks third-party scripts, framing, plugins and form hijacking.
// AdSense domains are added only when NEXT_PUBLIC_ADSENSE_CLIENT is set (verify against Google's current list).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${adScript}${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self'",
  `connect-src 'self' https://challenges.cloudflare.com${adScript}`,
  `frame-src https://challenges.cloudflare.com${adFrame}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    serverActions: { bodySizeLimit: "64kb" },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Never store pages that may carry a session cookie in shared caches (private), but keep back/forward cache working.
      { source: "/schools/:path*", headers: [{ key: "Cache-Control", value: "private, no-cache" }] },
    ];
  },
};

export default nextConfig;
