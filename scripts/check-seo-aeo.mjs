// SEO / AEO gate (Week 9, ADR-0009).
//
// Fails CI if a change removes the discoverability foundation that lets search
// engines and AI answer engines find, understand, and cite the app. It is a
// STATIC source check — dependency-free, no build or browser needed, so the CI
// job needs no `npm install`.
//
// What it guarantees stays present:
//   - the metadata route files (robots, sitemap, manifest, Open Graph image)
//   - the key Metadata API fields in app/layout.tsx
//   - JSON-LD structured data (WebSite + SoftwareApplication + FAQPage) on the
//     landing page, which is what answer engines parse into an entity.
//
// See ADR-0007 (SEO/AEO) and docs/seo-aeo-research.md.

import { existsSync, readFileSync } from "node:fs";

const errors = [];
const read = (p) => (existsSync(p) ? readFileSync(p, "utf8") : null);

// 1) Required metadata route files must exist.
const requiredFiles = [
  "app/robots.ts",
  "app/sitemap.ts",
  "app/manifest.ts",
  "app/opengraph-image.tsx",
];
for (const f of requiredFiles) {
  if (!existsSync(f)) errors.push(`Missing required SEO/AEO file: ${f}`);
}

// 2) app/layout.tsx must export the core Metadata API fields.
const layout = read("app/layout.tsx");
if (!layout) {
  errors.push("Missing app/layout.tsx");
} else {
  const needles = [
    ["metadataBase", "metadataBase"],
    ["description", "description:"],
    ["openGraph", "openGraph"],
    ["twitter", "twitter"],
    ["canonical", "canonical"],
    ["robots", "robots"],
  ];
  for (const [label, needle] of needles) {
    if (!layout.includes(needle)) {
      errors.push(`app/layout.tsx metadata is missing "${label}"`);
    }
  }
}

// 3) The landing page must ship JSON-LD structured data with the three entities.
const page = read("app/page.tsx");
if (!page) {
  errors.push("Missing app/page.tsx");
} else {
  if (!page.includes("application/ld+json")) {
    errors.push("app/page.tsx is missing JSON-LD structured data");
  }
  for (const type of ["WebSite", "SoftwareApplication", "FAQPage"]) {
    if (!page.includes(type)) {
      errors.push(`app/page.tsx JSON-LD is missing the ${type} entity`);
    }
  }
}

if (errors.length) {
  console.error("\u2717 SEO/AEO gate failed:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `\u2713 SEO/AEO gate passed (${requiredFiles.length} route files + layout metadata + landing JSON-LD).`,
);
