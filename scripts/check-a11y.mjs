// Accessibility gate (Week 9, ADR-0009).
//
// Fails CI on accessibility regressions that a STATIC source check can catch
// reliably. It complements two other layers, not replaces them:
//   - eslint's jsx-a11y rules (elevated to errors in eslint.config.mjs) catch the
//     JSX-semantic problems: missing alt text, unlabelled inputs, fake buttons.
//   - axe-core / WAVE catch runtime issues like colour contrast (see
//     docs/accessibility-audit.md).
//
// This gate enforces the things those tools can miss and that protect the
// WCAG 2.2 AA baseline (ADR-0008). Dependency-free: Node built-ins only.
//
// What it guarantees:
//   1. <html> keeps its lang attribute (screen readers need it).
//   2. No viewport setting disables pinch-zoom (WCAG 1.4.4 / 1.4.10).
//   3. No positive tabIndex (breaks the natural keyboard focus order).
//   4. UI components don't hardcode colours — they must come from the theme, so
//      the AA-tuned palette (ADR-0008) can't be bypassed per-component.

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const errors = [];

// --- 1) <html lang> ---
const layout = existsSync("app/layout.tsx")
  ? readFileSync("app/layout.tsx", "utf8")
  : null;
if (!layout) {
  errors.push("Missing app/layout.tsx");
} else if (!/<html[^>]*\slang=/.test(layout)) {
  errors.push("app/layout.tsx <html> is missing a lang attribute");
}

// --- 2) viewport must not block zoom ---
// Flag user-scalable=no or any maximum-scale cap, in layout metadata or raw tags.
for (const [file, src] of [["app/layout.tsx", layout]]) {
  if (!src) continue;
  if (/user-scalable\s*[=:]\s*['"]?no/i.test(src)) {
    errors.push(`${file}: viewport disables zoom (user-scalable=no)`);
  }
  if (/maximum-scale/i.test(src) || /maximumScale/.test(src)) {
    errors.push(`${file}: viewport caps zoom (maximum-scale) — remove it`);
  }
}

// --- Collect UI component/page files under app/ (*.tsx) ---
// opengraph-image.tsx is a build-time image generator (inline SVG-like styles),
// not a themed UI component, so it is exempt from the no-hardcoded-colour rule.
const COLOUR_EXEMPT = new Set(["app/opengraph-image.tsx"]);
const tsxFiles = readdirSync("app", { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile() && d.name.endsWith(".tsx"))
  .map((d) => join(d.parentPath ?? d.path, d.name).replaceAll("\\", "/"));

const HEX = /#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?\b/;
const RGB = /\brgba?\(/;

for (const file of tsxFiles) {
  const src = readFileSync(file, "utf8");

  // --- 3) positive tabIndex ---
  const tab = src.match(/tabIndex=\{?\s*(\d+)/);
  if (tab && Number(tab[1]) > 0) {
    errors.push(`${file}: positive tabIndex (${tab[1]}) breaks focus order`);
  }

  // --- 4) hardcoded colours in components ---
  if (!COLOUR_EXEMPT.has(file) && (HEX.test(src) || RGB.test(src))) {
    errors.push(
      `${file}: hardcoded colour — use the MUI theme (app/theme.ts) instead`,
    );
  }
}

if (errors.length) {
  console.error("\u2717 Accessibility gate failed:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `\u2713 Accessibility gate passed (checked ${tsxFiles.length} .tsx files: lang, zoom, tabIndex, themed colours).`,
);
