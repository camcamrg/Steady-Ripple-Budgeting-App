# ADR-0011: Cloudflare bot management — allow AI crawlers, block malicious bots

- **Status:** Accepted
- **Date:** 2026-12-22

## Context

For AEO, AI answer-engine crawlers (GPTBot, ClaudeBot, PerplexityBot,
Google-Extended, etc.) **must be able to reach the site** — if they're blocked at
the edge, the app can never be read or cited. At the same time, the app holds
sensitive financial data, so malicious/automated abuse (credential-stuffing,
scraping for resale, vulnerability scanners) should be challenged or blocked.

The app's Vercel origin is `steadyripple.vercel.app`; the public domain
**`steadyripple.app`** is registered on Cloudflare Registrar and proxied
(orange-cloud) in front of Vercel so Cloudflare's edge controls apply. The app's own `robots.ts` already *invites* AI crawlers; this
ADR records the matching edge policy. Edge settings live in the Cloudflare
dashboard, not in this repo, so they are documented here and in
[`docs/cloudflare-bot-settings.md`](../cloudflare-bot-settings.md) rather than
committed as code.

## Options considered

- **Block all bots (Bot Fight Mode, coarse)** — simplest, but on the free tier it
  can also challenge AI crawlers, which would defeat AEO. Rejected as the sole
  control.
- **Allow everything** — maximises crawlability but leaves the financial app
  exposed to automated abuse. Rejected.
- **Allow verified + AI bots, challenge "definitely automated" (chosen)** — use
  Cloudflare's verified-bot allowlist and the AI-crawler allow setting so good and
  AI bots pass, while genuinely automated/malicious traffic is challenged or
  blocked. Add WAF rules and rate limiting on the sensitive paths.

## Decision

On the Cloudflare zone for the custom domain:

1. **Allow AI crawlers (req #5):** ensure any "Block AI bots / AI Scrapers and
   Crawlers" control is set to **Allow**, and add a WAF rule that explicitly
   *skips* remaining bot protections for verified AI crawler user agents.
2. **Block malicious bots (req #6):** enable **(Super) Bot Fight Mode** to
   challenge/block "definitely automated" traffic while allowing verified bots;
   add WAF custom rules to block known-bad behaviour; add a **rate-limiting** rule
   on the auth path (`/login`, `/auth/*`); keep Security Level at Medium or above.
3. Keep the two in order: the **allow** rule for AI/verified bots runs **before**
   the block rules, so good crawlers are never caught by the malicious-bot net.

## Consequences

- **Easier:** AI answer engines can crawl (supporting AEO) while automated abuse
  of a financial app is curbed at the edge, before it ever reaches Vercel.
- **Harder / trade-offs:** Fine-grained "allow AI but block bad" needs a paid
  Cloudflare plan (Super Bot Fight Mode / WAF custom rules); the free tier is
  coarser and may need manual WAF allow rules first. Edge config lives outside the
  repo, so it must be documented (this ADR + the guide) and can't be unit-tested.
- **Next steps:** Apply the settings from `docs/cloudflare-bot-settings.md` on the
  custom-domain zone; after cutover, re-check that `GPTBot`/`ClaudeBot` etc. get
  `200` (not a challenge) and that the app still loads for real users.
