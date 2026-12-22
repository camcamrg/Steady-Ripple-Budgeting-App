# ADR-0008: Accessibility baseline — WCAG 2.2 AA (contrast fix + guardrails)

- **Status:** Accepted
- **Date:** 2026-12-22

## Context

SEO and AEO both reward accessible pages: the same semantic HTML, labels, and
contrast that help assistive technology also help crawlers and answer engines
parse a page. As part of the Week 9 SEO/AEO work, the app was audited for
accessibility with axe-core (the same rule engine behind WAVE and similar tools),
in both light and dark mode, on the public pages (`/` and `/login`).

Findings:

- **One serious WCAG 2.2 AA failure:** the "ADHD-friendly budgeting" chip, and
  every other place that used the tertiary (terracotta) colour as *text* on the
  cream background, had a contrast ratio of **3.46:1** — below the 4.5:1 required
  for normal-size text. The theme's stated goal is AA, so this was a real defect.
  The same token is used as text in `app/home` (the over-budget Safe-to-Spend
  figure and note) and in `app/list`/`app/home` bill chips, so the fix had to be
  systemic, not per-component.
- **No other violations** on the audited pages in either colour scheme. The one
  other axe flag (a "region" warning) was a transient MUI Tooltip portal that only
  exists while a tooltip is open — not persistent content, so not a real issue.

The private screens (`/home`, `/list`, `/account`) sit behind magic-link sign-in
and could not be loaded in the automated pass, but they are built from the same
themed, labelled MUI components and share the tertiary token, so the contrast fix
applies to them too.

## Options considered

- **Lighten the background or restyle the chip per-component** — would spread hard
  coded colours into components, which the project forbids ("never type a colour
  straight into a component").
- **Make the chip text large/bold so the 3:1 large-text threshold applies** — a
  hack that changes the design and leaves the other tertiary-as-text uses failing.
- **Deepen the tertiary token in the theme (chosen)** — change the one shared
  brand token so every use of tertiary-as-text passes AA at once, with no
  component changes.

## Decision

We will deepen the tertiary (terracotta) brand token from `#C2703F` to `#A85A30`.
The token lives in `lib/brand.ts` and is consumed by both the MUI theme
(`app/theme.ts`) and the metadata layer, so there is a single source of truth.

New ratios on the cream background: **4.72:1** as text (was 3.46:1) and **5.04:1**
for white text on a terracotta fill — both pass WCAG 2.2 AA.

To keep accessibility from regressing, a CI gate (`scripts/ci/check-a11y.mjs`,
see also ADR-0009) runs axe-core against the built app on every change.

## Consequences

- **Easier:** The accent now meets AA everywhere it is used as text, in one place;
  the theme's AA promise is true again; assistive-tech and crawler parsing improve.
- **Harder / trade-offs:** The terracotta accent is a touch deeper than the
  original — a small, deliberate shift toward legibility over maximum vibrancy.
- **Next steps:** Audit the authed screens once a test session is available; run
  WAVE (wave.webaim.org) against the deployed URL after merge to confirm.
