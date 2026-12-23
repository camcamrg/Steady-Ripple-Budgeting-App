# Week 9 — Summary of Changes (SEO / AEO, Accessibility, CI/CD, Bot Management)

**Project:** Steady Ripple — calm, ADHD-friendly budgeting app
**Live site:** https://steadyripple.app
**Repository:** https://github.com/camcamrg/Week-3-ADHD-Budgeting-App
**Delivered via:** PR #4 (feature work) and PR #5 (audit evidence), both merged to `main`.

This is a factual record of what changed. The reflective one-page write-up is a
separate document.

---

## 1. What shipped, by assignment requirement

| # | Requirement | What was done | Evidence |
|---|---|---|---|
| 1 | ADRs for AEO/SEO decisions | 5 new ADRs written (0007–0011), none erased | `docs/adr/0007`–`0011` |
| 2 | WAVE accessibility test + document + fix | Audited with axe-core (WAVE's engine) in light + dark; fixed a contrast failure; verified 0/0 live | `docs/accessibility-audit.md` |
| 3 | Deploy a11y fixes + CI a11y check | Contrast fix deployed; `Accessibility` CI job added | `scripts/check-a11y.mjs`, `.github/workflows/ci.yml` |
| 4 | Schema so AI bots can crawl | JSON-LD (WebSite, SoftwareApplication, FAQPage), robots, sitemap, manifest, OG image | `app/layout.tsx`, `app/page.tsx`, `app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts`, `app/opengraph-image.tsx` |
| 5 | Cloudflare settings allowing AI bot traffic | Bot Fight Mode OFF; WAF rule allows verified + named AI crawlers | `docs/adr/0011`, `docs/cloudflare-bot-settings.md` |
| 6 | Thwart malicious bots via Cloudflare | WAF Managed Challenge on empty UA / high threat score; rate limit on `/login` + `/auth/` | `docs/adr/0011`, `docs/cloudflare-bot-settings.md` |
| 7 | CI/CD SEO/AEO checks on every change | `SEO / AEO` CI job runs on every push and PR | `scripts/check-seo-aeo.mjs`, `.github/workflows/ci.yml` |
| 8 | Google Search Console + Analytics | Verification meta tag + GA4 tag deployed; sitemap served | `app/layout.tsx`, `app/Analytics.tsx`, `docs/adr/0010` |
| 9 | Summary + Summary of Changes | This document + the one-page summary | this file |

---

## 2. Technical changes

### SEO / AEO (so search crawlers and AI answer engines can read and cite the site)
- **Structured data (JSON-LD)** emitted on the homepage — confirmed live:
  `WebSite`, `SoftwareApplication` (with `Offer`), and `FAQPage` (with `Question`/`Answer`).
- **`app/robots.ts`** — allows all crawlers on public content, disallows private
  routes (`/home`, `/list`, `/account`, `/auth/`), and points to the sitemap.
- **`app/sitemap.ts`** — generates `sitemap.xml` (public homepage).
- **`app/manifest.ts`** — PWA/web manifest.
- **`app/opengraph-image.tsx`** — generated Open Graph share image.
- **`lib/site.ts`** — single source of the canonical/site URL, pointed at the
  `steadyripple.app` custom domain; `<link rel="canonical">` confirmed live.
- **Metadata** in `app/layout.tsx` — title, description, Open Graph, canonical,
  Google verification tag.

### Accessibility (WCAG 2.2 AA)
- **Contrast fix (A-01):** the shared tertiary brand colour was deepened from
  `#C2703F` to `#A85A30` in `lib/brand.ts` (consumed by `app/theme.ts`), raising
  terracotta-as-text on cream from 3.46:1 to 4.72:1. No colours hardcoded in
  components.
- **Audit:** `docs/accessibility-audit.md` records the method, findings, the fix,
  and live verification — `/` and `/login` show **0 errors / 0 contrast errors** on
  the real rendered DOM in both themes.
- **WAVE online-tool caveat** documented: the online tool reports false errors on
  this Next.js app because it re-renders cross-origin; the browser extension is the
  correct tool.

### CI/CD gates (`.github/workflows/ci.yml`)
- New **`SEO / AEO`** job (`scripts/check-seo-aeo.mjs`) and **`Accessibility`** job
  (`scripts/check-a11y.mjs`), both run on every push and pull request, alongside the
  existing Lint, Type-check, Build, Skills, Security-audit, and RLS-isolation jobs.
- All 30 checks passed on the merged PRs.

### Cloudflare (custom domain + bot management)
- **Custom domain** `steadyripple.app` registered on Cloudflare Registrar, DNS
  configured (CNAME at root + `www`), proxied (orange-cloud), SSL/TLS Full (strict).
- **Allow AI bots:** Bot Fight Mode turned **off**; a WAF custom rule allows
  verified bots (`cf.client.bot`) plus named AI crawlers (GPTBot, ClaudeBot,
  PerplexityBot, Google-Extended, CCBot, Applebot).
- **Block/challenge bad bots:** WAF Managed Challenge on empty user-agent or high
  threat score; a rate-limit rule on `/login` and `/auth/` (10 requests / 10s → Block).
- **Verified by curl:** GPTBot → 200, ClaudeBot → 200, normal browser → 200, empty
  user-agent → 403 (challenged). Recorded in `docs/adr/0011` and
  `docs/cloudflare-bot-settings.md`.

### Analytics & Search Console
- **GA4** tag (`app/Analytics.tsx`) renders only when `NEXT_PUBLIC_GA_ID` is set;
  live and firing.
- **Search Console** verification via the `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`
  meta tag; live.
- Both IDs are public-by-design config (`NEXT_PUBLIC_*`), not secrets — recorded in
  `docs/adr/0010`. Real secrets stay in gitignored `.env`.

---

## 3. New / changed files (decc1c3..main)

- **New app routes/components:** `app/robots.ts`, `app/sitemap.ts`, `app/manifest.ts`,
  `app/opengraph-image.tsx`, `app/Analytics.tsx`, `app/HomeCta.tsx`
- **Changed app:** `app/layout.tsx`, `app/page.tsx`, `app/theme.ts`
- **New lib:** `lib/site.ts`, `lib/brand.ts`
- **New CI scripts:** `scripts/check-seo-aeo.mjs`, `scripts/check-a11y.mjs`
- **CI config:** `.github/workflows/ci.yml`, `eslint.config.mjs`, `package.json`
- **Config:** `next.config.ts`, `.env.example`
- **New ADRs:** `docs/adr/0007`–`0011`
- **New docs:** `docs/accessibility-audit.md`, `docs/seo-aeo-research.md`,
  `docs/cloudflare-bot-settings.md`, `docs/week9-summary-of-changes.md` (this file)
- 27 files changed, ~1,336 insertions.

---

## 4. How to re-verify (anyone can reproduce)

```bash
curl -s https://steadyripple.app/robots.txt | head        # directives + sitemap line
curl -s https://steadyripple.app/sitemap.xml              # HTTP 200, lists homepage
curl -s https://steadyripple.app/ | grep -o '"@type":"[A-Za-z]*"' | sort -u   # JSON-LD
curl -s -A GPTBot  https://steadyripple.app/ -o /dev/null -w "%{http_code}\n"  # 200
curl -s -A ""      https://steadyripple.app/ -o /dev/null -w "%{http_code}\n"  # 403
```
