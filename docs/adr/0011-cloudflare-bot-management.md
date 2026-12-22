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

On the Cloudflare zone for the custom domain (**Free plan**). The free
**Bot Fight Mode** is all-or-nothing — it cannot be given an exception for
verified/AI crawlers (that granular control is Super Bot Fight Mode, Pro-only),
and on the free plan a WAF "skip" rule **cannot** skip Bot Fight Mode. Because
letting AI crawlers in is the whole point (AEO), we **turn Bot Fight Mode off**
and implement allow/block precisely with WAF custom rules, so AI-crawler access
is guaranteed and testable:

1. **Allow AI crawlers (req #5):** WAF custom rule `Allow verified + AI bots`,
   placed **first**, matching verified bots (`cf.client.bot`) and the AI-crawler
   user agents (GPTBot, ClaudeBot, PerplexityBot, Google-Extended, CCBot,
   Applebot); action **Skip → all remaining custom rules**.
2. **Block malicious bots (req #6):** WAF custom rule `Challenge bad bots` —
   action **Managed Challenge** when the user agent is empty or
   `cf.threat_score ge 10`; plus a **rate-limiting** rule on the auth path
   (`/login`, `/auth/*`): 10 requests / 10s per IP → **Block** (Managed Challenge
   on rate limiting is Pro-only).
3. Order matters: the allow rule runs **before** the challenge rule, so good
   crawlers are skipped before the bad-bot net runs.

**Verified 2026-12-22** (curl against the live edge, `steadyripple.app`):
`GPTBot` → `200`, `ClaudeBot` → `200`, a normal browser UA → `200`, and an empty
user agent → `403 cf-mitigated: challenge`. This is the intended "allow AI,
block bad" behaviour. If the site later moves to a Pro plan, Super Bot Fight Mode
can restore Bot Fight Mode *with* a verified/AI-bot allowance.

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
