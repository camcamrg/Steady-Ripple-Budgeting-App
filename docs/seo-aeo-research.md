# SEO & AEO research notes

Research done 2026-12-22 to guide the discoverability work in
[ADR-0007](adr/0007-seo-and-aeo-metadata.md). Captures what was found, what was
implemented, and how to verify it.

- **SEO** = Search Engine Optimization (Google, Bing).
- **AEO** = Answer Engine Optimization (ChatGPT, Perplexity, Google AI Overviews)
  — being understood and *cited* by AI answers, not just ranked.

## What the research said

**SEO, technical (Next.js 16):**

- Use the native **Metadata API** — it replaces `next/head` and `next-seo`. Set
  `metadataBase`, a title template, `openGraph`, `twitter`, `alternates.canonical`,
  and `robots` directives.
- Use the file conventions `app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts`,
  and `app/opengraph-image.tsx` (dynamic Open Graph image via `next/og`).

**AEO, content + structure:**

- **JSON-LD structured data** is the core machine-readable signal — define the
  site/app as an entity (`WebSite`, `SoftwareApplication`, `Organization`).
- **Extractable, answer-ready content:** answer engines pull disproportionately
  from the top of the page; a short, direct answer under each heading helps.
- A visible **FAQ** with matching `FAQPage` schema is the single highest-weight
  content signal cited.
- **Keep crawler access open** to AI bots; complete metadata helps.

**Caveats (sources were mostly vendor blogs):**

- Big numeric claims ("3× more citations with schema") are unverified vendor
  figures — treat as hypotheses, not facts.
- Google has limited FAQ **rich results** to government/health sites since 2023,
  so FAQ schema helps AEO extraction more than classic Google rich snippets.
- Schema must match the **visible** text on the page, or it can be ignored.

## What we implemented

| Area | File |
|---|---|
| Shared brand tokens (one source of truth) | `lib/brand.ts` |
| Shared site constants (URL, name, description) | `lib/site.ts` |
| Rich metadata (OG, Twitter, canonical, robots, keywords, themeColor) | `app/layout.tsx` |
| `robots.txt` (allows AI bots; blocks private areas) | `app/robots.ts` |
| `sitemap.xml` (public landing only) | `app/sitemap.ts` |
| Web app manifest (themed, installable) | `app/manifest.ts` |
| 1200×630 Open Graph share image | `app/opengraph-image.tsx` |
| Server-rendered landing + visible FAQ + JSON-LD (`WebSite`, `SoftwareApplication`, `FAQPage`) | `app/page.tsx` |
| Sign-in CTA split out as a small client component | `app/HomeCta.tsx` |

The private app screens (`/home`, `/list`, `/account`) are intentionally left out
of the sitemap and blocked in robots — they're behind sign-in and show per-user
data.

## How to verify (after deploy)

1. `https://steadyripple.vercel.app/robots.txt` and `/sitemap.xml` load correctly.
2. `https://steadyripple.vercel.app/opengraph-image` renders the share image.
3. View source on `/` — the `<script type="application/ld+json">` and the FAQ text
   are present in the server HTML.
4. [Google Rich Results Test](https://search.google.com/test/rich-results) and the
   [Schema Markup Validator](https://validator.schema.org/) pass for `/`.
5. Paste the URL into a chat app / social preview to confirm the card renders.
6. Submit the sitemap in Google Search Console once the domain is verified.

## Sources

- [Next.js — Metadata and OG images](https://nextjs.org/docs/app/getting-started/metadata-and-og-images.md)
- [How to Configure SEO in Next.js 16 (jsdevspace)](https://jsdevspace.substack.com/p/how-to-configure-seo-in-nextjs-16)
- [Next.js 16 SEO Best Practices (Webkul)](https://webkul.com/blog/next-js-16-seo-best-practices/amp/)
- [Answer Engine Optimization best practices (HubSpot)](https://blog.hubspot.com/marketing/answer-engine-optimization-best-practices)
- [What Is Answer Engine Optimization? (Semrush)](https://www.semrush.com/blog/answer-engine-optimization)
- [Schema for AEO (Search Atlas)](https://searchatlas.com/blog/schema-for-aeo/)
- [How to Optimize for AEO (Clearscope)](https://www.clearscope.io/blog/how-to-optimize-for-aeo)
