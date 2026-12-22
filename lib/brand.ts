/**
 * Brand tokens — the single source of truth for the handful of colours and
 * names shared by BOTH the MUI theme (`app/theme.ts`) and the SEO / metadata
 * layer (web manifest, Open Graph image), so a colour used in metadata can
 * never silently drift from the theme.
 *
 * Components still read colours from the theme (`app/theme.ts`), never from
 * here — the theme imports these tokens so there is one place to change them.
 */
export const BRAND = {
  name: "Steady Ripple",
  tagline:
    "A calm, ADHD-friendly way to stay on top of your money and your time.",

  // Core palette (light mode anchors; dark-mode equivalents live in the theme).
  teal: "#1F5B56", // primary.main — deep, grounded, calm
  tealDark: "#143D39", // primary.dark
  cream: "#FBF7F0", // background.default — warm, easy on the eyes
  // tertiary.main — the cozy "dopamine" accent. Deepened from #C2703F to meet
  // WCAG 2.2 AA as *text* on the cream background (4.72:1; the lighter tone was
  // 3.46:1 and failed). See ADR-0008.
  terracotta: "#A85A30",
  ink: "#2A2420", // text.primary — warm near-black
  charcoal: "#1C2023", // dark-mode background.default
} as const;
