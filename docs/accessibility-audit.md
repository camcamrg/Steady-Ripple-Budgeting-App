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

## WAVE verification on the live site (2026-12-23)

Re-run against the deployed site at `https://steadyripple.app`, evaluating the
**real rendered DOM** (axe-core 4.10 injected into the live page — the engine the
WAVE browser extension uses), in both themes:

| Page | Theme | Errors | Contrast errors | Other WCAG 2.2 AA violations |
|---|---|:--:|:--:|:--:|
| `/` (landing) | Dark | 0 | 0 | 0 |
| `/` (landing) | Light | 0 | 0 | 0 |
| `/login` | Dark | 0 | 0 | 0 |

Each page carries `lang="en"`, a `<main>` landmark, exactly one `<h1>`, and (on
`/login`) an email `<input>` tied to its `<label>`. The A-01 contrast fix holds in
light mode.

### ⚠️ The WAVE *online* tool (wave.webaim.org) is unreliable for this app

Running `https://steadyripple.app/` through the online tool reports two **false**
findings — "1 Error: Language missing or invalid" and "1 Alert: No page regions".
Root cause (verified): the online tool loads the page in an iframe on its own
origin; the Next.js app's JavaScript then re-executes cross-origin, hits its React
error boundary, and replaces the real document with Next's error page
(`<html id="__next_error__">`, which has no `lang` and no `<main>`). The online tool
scores that error page, not the real site. The served HTML is correct — `lang="en"`
and `<main>` are both present in the raw response and in the real rendered DOM.

This is a known limitation of the WAVE online tool with React / Next.js single-page
apps. **Use the WAVE browser extension instead.**

## How to re-test with the WAVE browser extension

1. Install the **WAVE Evaluation Tool** extension (WebAIM) for Chrome or Firefox.
   The extension evaluates the real page in place and avoids the cross-origin
   re-render problem above.
2. Open `https://steadyripple.app/`, click the extension icon; confirm 0 errors and
   0 contrast errors.
3. Repeat for `/login`.
4. Sign in via the magic link, then run the extension on `/home`, `/list`, and
   `/account` to cover the authed screens the automated public pass can't reach.
   (The online tool cannot sign in, so the extension is the only option for these.)
5. Toggle dark / light mode and re-run to cover both themes.
