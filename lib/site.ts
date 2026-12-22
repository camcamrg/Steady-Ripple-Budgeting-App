import { BRAND } from "./brand";

/**
 * Site-wide constants for the SEO / AEO metadata layer — one place that every
 * metadata file (layout, robots, sitemap, manifest, JSON-LD) reads from, so the
 * canonical URL, name, and description can never disagree across files.
 *
 * SITE_URL can be overridden per-environment with NEXT_PUBLIC_SITE_URL (e.g. a
 * preview deployment); it falls back to the production URL. The trailing slash
 * is stripped so callers can safely append paths.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://steadyripple.vercel.app"
).replace(/\/$/, "");

export const SITE = {
  name: BRAND.name,
  /** Used as the <title> default and in social cards. */
  title: `${BRAND.name} — calm, ADHD-friendly budgeting`,
  description: BRAND.tagline,
  url: SITE_URL,
  locale: "en_US",
} as const;
