import { ImageResponse } from "next/og";
import { BRAND } from "@/lib/brand";

/**
 * The 1200×630 image shown when a Steady Ripple link is shared (social cards,
 * chat previews, some AI answer surfaces). Next.js wires this file up as both
 * og:image and twitter:image automatically (see ADR-0007).
 *
 * Drawn with the brand tokens and the system sans-serif — no remote font fetch,
 * so it builds offline and needs no extra network/CSP allowance.
 */
export const alt = `${BRAND.name} — ${BRAND.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          backgroundColor: BRAND.cream,
          padding: "80px 96px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Accent pill */}
        <div
          style={{
            display: "flex",
            alignSelf: "flex-start",
            color: "#FFFFFF",
            backgroundColor: BRAND.terracotta,
            borderRadius: 999,
            padding: "10px 28px",
            fontSize: 30,
            fontWeight: 600,
            marginBottom: 40,
          }}
        >
          ADHD-friendly budgeting
        </div>

        <div
          style={{
            fontSize: 108,
            fontWeight: 700,
            color: BRAND.teal,
            letterSpacing: "-0.03em",
            lineHeight: 1,
          }}
        >
          {BRAND.name}
        </div>

        <div
          style={{
            fontSize: 44,
            color: BRAND.ink,
            marginTop: 32,
            maxWidth: 900,
            lineHeight: 1.3,
          }}
        >
          Small choices, steady ripples — money and time, in one calm place.
        </div>

        {/* Baseline rule in brand teal */}
        <div
          style={{
            marginTop: 56,
            height: 10,
            width: 200,
            borderRadius: 999,
            backgroundColor: BRAND.teal,
          }}
        />
      </div>
    ),
    { ...size },
  );
}
