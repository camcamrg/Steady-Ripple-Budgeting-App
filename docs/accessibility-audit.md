# Accessibility audit (WCAG 2.2 AA)

Audit done 2026-12-22 for the Week 9 SEO/AEO work. Tooling: **axe-core 4.10** (the
same rule engine behind WAVE and most automated checkers) run against the app in
the browser, in **both light and dark mode**. Results and fixes feed
[ADR-0008](adr/0008-accessibility-wcag-aa.md) and the CI gate
[ADR-0009](adr/0009-seo-aeo-accessibility-ci-gates.md).

## Why this matters for SEO / AEO

The semantic HTML, labels, headings, and colour contrast that assistive technology
needs are the *same* signals search crawlers and AI answer engines use to parse a
page. An accessible page is an easier page to index and to cite.

## Pages audited

| Page | Light | Dark | Notes |
|---|---|---|---|
| `/` (landing) | ✅ 0 (after fix) | ✅ 0 | `<main>`, one `<h1>`, FAQ as `<dl>`, labelled toggle button |
| `/login` | ✅ 0* | ✅ 0 | `<h1>` "Welcome", email `<input>` tied to its `<label>`, `<form>` landmark |
| `/home`, `/list`, `/account` | — | — | Behind magic-link sign-in; not loadable in the automated pass. Same themed, labelled components; the contrast fix below applies to them too. |

\* The only flag on `/login` light was a transient MUI Tooltip portal ("region")
that exists only while a tooltip is open — supplementary content, not a real issue.

## Findings

| # | Severity | Issue | Status |
|---|---|---|---|
| A-01 | Serious | Tertiary (terracotta) colour used as **text** on the cream background was **3.46:1** — below the WCAG AA 4.5:1 minimum. Affected the landing chip plus tertiary-as-text in `app/home` and bill chips in `app/list`. | ✅ Fixed |
| A-02 | — (false positive) | "region" flag from the MUI Tooltip portal rendered outside landmarks. Transient, correctly `role="tooltip"`. | No action |

### Fix for A-01

Deepened the shared tertiary brand token in `lib/brand.ts` from `#C2703F` to
`#A85A30` (consumed by `app/theme.ts`). No component colours were hardcoded.

- As text on cream: **3.46:1 → 4.72:1** ✅
- White text on a terracotta fill: **5.04:1** ✅

## Things that were already good

- `lang="en"` on `<html>`; visible keyboard focus outline (`:focus-visible`) in the
  theme; large (48px min) tap targets; the Lexend typeface (chosen for reading
  fluency); the theme-wide AA intent for all other colour pairs.

## How to re-test with WAVE (after deploy)

1. Deploy the branch, then open [wave.webaim.org](https://wave.webaim.org/).
2. Enter `https://steadyripple.vercel.app/` and run it; confirm 0 contrast errors.
3. Repeat for `/login`.
4. Sign in and re-run WAVE on `/home`, `/list`, `/account` to cover the authed
   screens the automated pass couldn't reach.
5. The browser extension version of WAVE can test the live, signed-in pages
   directly.
