# ADR-0010: Google Analytics 4 and Search Console verification

- **Status:** Accepted
- **Date:** 2026-12-22

## Context

The Week 9 assignment requires adding the site to **Google Search Console** (to
submit the sitemap, see indexing status, and catch crawl errors) and **Google
Analytics** (to measure traffic). Both need code changes: a verification tag for
Search Console and the analytics (gtag) snippet for GA4. The app runs on Next.js
16 (App Router), ships a Content-Security-Policy, and must not load third-party
scripts in environments that don't have an account configured (local dev, CI).

## Options considered

- **`@next/third-parties` `GoogleAnalytics`** — official, handles SPA page views,
  but adds a dependency.
- **Manual gtag via `next/script` (chosen)** — no new dependency, fits the repo's
  minimal footprint; we re-send a `page_view` on App Router navigation ourselves.
- **Search Console: DNS vs HTML tag** — we wire the **HTML-tag** method through the
  Metadata API (`verification.google`) so it lives in code and is reviewable; DNS
  remains an option the user can choose instead.

## Decision

- Add `app/Analytics.tsx`, a client component that renders **nothing** unless
  `NEXT_PUBLIC_GA_ID` is set. When set, it loads gtag (`afterInteractive`) and
  sends a `page_view` on every pathname change. It is mounted once in
  `app/layout.tsx`.
- Add Search Console verification via `metadata.verification.google`, read from
  `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`; no tag is emitted when unset.
- Allow the Google Analytics hosts in the CSP (`script-src`, `img-src`,
  `connect-src`) so analytics keeps working once the CSP is enforced (ADR-0005).
- Document both variables in `.env.example`.

Account setup stays with the site owner: create the GA4 property and the Search
Console property in Google, then set the two environment variables in Vercel.

## Consequences

- **Easier:** Traffic is measurable and the site is verifiable in Search Console,
  with zero third-party code running until the IDs are configured.
- **Harder / trade-offs:** GA loads Google's script and sets cookies — a privacy
  cost to weigh against the measurement benefit; it is off by default here. Manual
  gtag means we own the page-view-on-navigation logic (small) instead of a library.
- **Next steps:** In Google, create the GA4 property and verify the site in Search
  Console; set `NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` in
  Vercel; submit `https://steadyripple.vercel.app/sitemap.xml` in Search Console.
  If stricter privacy is wanted later, consider a cookieless or consent-gated setup.
