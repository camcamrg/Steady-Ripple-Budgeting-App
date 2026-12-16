import type { NextConfig } from "next";

// Security response headers applied to EVERY route (see ADR-0005).
// These are defense-in-depth: the browser enforces them on top of our auth + RLS.
//
// Content-Security-Policy is shipped in *Report-Only* mode first, so it can never
// break the app — the browser reports violations (to the console) instead of
// blocking. Once the console is clean under real use, switch the header name to
// "Content-Security-Policy" to enforce it.
//
// Note: Strict-Transport-Security (HSTS) is already added by Vercel at the edge,
// so we don't duplicate it here.
const cspReportOnly = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  // Emotion / MUI inject inline <style> tags, so styles need 'unsafe-inline'.
  "style-src 'self' 'unsafe-inline'",
  // Next.js injects a small inline bootstrap script; 'unsafe-inline' keeps the
  // app working while we observe in Report-Only mode. Tighten to a nonce later.
  "script-src 'self' 'unsafe-inline'",
  // Supabase REST, Auth, and Realtime (websocket).
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
].join("; ");

const securityHeaders = [
  // Clickjacking: this app should never be framed by another site.
  { key: "X-Frame-Options", value: "DENY" },
  // Stop the browser from guessing (MIME-sniffing) content types.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Don't leak full URLs (which can carry context) to other origins.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // We don't use these device features — turn them off.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  // CSP in observe-only mode (see note above). Flip the key to
  // "Content-Security-Policy" to enforce once the console is clean.
  { key: "Content-Security-Policy-Report-Only", value: cspReportOnly },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
