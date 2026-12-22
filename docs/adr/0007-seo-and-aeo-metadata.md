# ADR-0007: Add SEO and AEO metadata (Next.js Metadata API + JSON-LD)

- **Status:** Accepted
- **Date:** 2026-12-22

## Context

The live app (https://steadyripple.vercel.app/) shipped with almost no
discoverability layer. `app/layout.tsx` set only a `title` and `description`, and
the app had no `robots.txt`, no `sitemap.xml`, no Open Graph / Twitter cards, no
web manifest, and no structured data. The landing page was also a single
`"use client"` component.

Two related goals motivated a change:

- **SEO** (classic search engines) — be crawlable, indexable, and render a proper
  preview when a link is shared.
- **AEO** (answer engines: ChatGPT, Perplexity, Google AI Overviews) — expose
  machine-readable, extractable content so the app can be understood and cited.

Research (see [`docs/seo-aeo-research.md`](../seo-aeo-research.md)) pointed to the
same foundation for both: complete metadata, open crawler access, JSON-LD
structured data that matches visible content, and short, answer-ready copy.

## Options considered

- **Add `<head>` tags / the `next-seo` package by hand** — familiar, but Next.js
  16's native Metadata API supersedes both and keeps metadata typed and
  co-located with routes. Extra dependency, no upside.
- **Metadata-only, leave the landing page client-rendered** — quick, but the
  marketing copy and any FAQ would ship inside a client bundle, which is weaker
  for answer-engine extraction, and gives no clean server hook for JSON-LD.
- **Native Metadata API + file conventions + a server landing page (chosen)** —
  use `app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts`,
  `app/opengraph-image.tsx`, enrich `app/layout.tsx` metadata, and make the
  landing page a server component that renders a visible FAQ and JSON-LD into the
  initial HTML. Only the sign-in CTA stays client-side (`app/HomeCta.tsx`).

## Decision

We will adopt the native Next.js Metadata API and file conventions, and convert
the landing page to a server component.

- Shared facts (URL, name, description, brand colours) live in `lib/site.ts` and
  `lib/brand.ts` so every metadata surface agrees and theme colours never drift.
- `app/robots.ts` allows all crawlers — **including** AI bots — and only blocks
  the private, per-user areas (`/home`, `/list`, `/account`, `/auth/`).
- `app/page.tsx` renders a short, visible FAQ whose text is the single source for
  the `FAQPage` JSON-LD, alongside `WebSite` and `SoftwareApplication` entities.

## Consequences

- **Easier:** Links get real social/answer-engine previews; search engines get a
  sitemap and robots rules; answer engines get structured, extractable content
  and an entity to cite. Metadata is typed and lives next to the code.
- **Harder / trade-offs:** The landing page is now split into a server component
  plus a small client CTA — a little more structure than one file. The FAQ adds
  content to a deliberately minimal page (kept short and calm). FAQ *rich results*
  in classic Google are limited to gov/health sites since 2023, so the FAQ's main
  payoff is AEO extraction, not Google rich snippets.
- **Next steps:** After deploy, validate with Google Rich Results Test and a
  sitemap/robots check; consider adding 192×192 and 512×512 PNG icons for a fuller
  web manifest. `NEXT_PUBLIC_SITE_URL` can override the canonical URL for previews.
