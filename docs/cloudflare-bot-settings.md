# Cloudflare bot settings — step by step

How to configure the Cloudflare zone (the custom domain in front of Vercel) to
**allow AI crawlers** (for AEO) while **blocking malicious bots** (req #5 and #6).
Decision and rationale: [ADR-0011](adr/0011-cloudflare-bot-management.md).

> These are dashboard settings, not code. Apply them on the Cloudflare zone for
> your domain. Where a step is plan-dependent, both the Free and Pro paths are
> given.

## 0. Prerequisite — put the domain on Cloudflare (proxied)

1. Register the domain through **Cloudflare Registrar** (Domain Registration →
   Register Domains) — the zone is created instantly, no nameserver move. (If the
   domain lives elsewhere, Add a site and move its nameservers to Cloudflare.)
2. In **Vercel → Project → Settings → Domains**, add the custom domain; Vercel
   shows the DNS record(s) it wants (a `CNAME` per hostname — e.g. apex `@` and
   `www` — pointing at a `*.vercel-dns-NNN.com` target).
3. Add those records in **Cloudflare → DNS**. Set them **DNS-only (grey cloud)**
   first so Vercel can verify and issue its TLS certificate.
4. Once Vercel marks the domain **valid**, switch the records to **Proxied**
   (orange cloud) — edge controls only apply to proxied traffic — and set
   **SSL/TLS → Full (strict)**. (`.app` is HTTPS-only; never use Flexible.)

## 1. Allow AI crawlers (req #5)

**Goal:** GPTBot, ClaudeBot, PerplexityBot, Google-Extended, CCBot, etc. get
`200`, not a challenge.

> **Free-plan note:** Bot Fight Mode is all-or-nothing on the free plan — it
> cannot be told to skip verified/AI crawlers (that is Super Bot Fight Mode,
> Pro), and a WAF "skip" rule cannot skip it either. So we **turn Bot Fight Mode
> OFF** (Security → Bots) and do allow/block with WAF custom rules, which lets us
> *guarantee and test* AI-crawler access.

- **Security → Security rules → Custom rules → Create rule**, name it
  `Allow verified + AI bots`, placed **first** (rules run top-down). Use the
  expression editor:
  ```
  (cf.client.bot) or (http.user_agent contains "GPTBot") or (http.user_agent contains "ClaudeBot") or (http.user_agent contains "PerplexityBot") or (http.user_agent contains "Google-Extended") or (http.user_agent contains "CCBot") or (http.user_agent contains "Applebot")
  ```
  - Action: **Skip** → tick **All remaining custom rules**, so these crawlers
    bypass the challenge rule below.
- Keep the app's `robots.ts` as-is — it already allows all crawlers and only
  disallows the private `/home`, `/list`, `/account`, `/auth/` paths.

## 2. Block malicious bots (req #6)

**Goal:** challenge or block "definitely automated" / abusive traffic without
catching the allowed bots above.

- **Security → Security rules → Custom rules** (after the allow rule from step 1):
  - `Challenge bad bots` — Action **Managed Challenge**, expression:
    ```
    (http.user_agent eq "") or (cf.threat_score ge 10)
    ```
    Managed Challenge (not Block) so it can't lock out a real person — it just
    makes suspicious/automated traffic prove it is human.
- **Security → Rate limiting rules → Create rule:** protect the auth path —
  expression:
  ```
  (http.request.uri.path eq "/login") or (http.request.uri.path contains "/auth/")
  ```
  **10 requests / 10s per IP → Block** (the free plan only offers Block here; the
  10s mitigation window means no one is locked out for long). Blunts
  credential-stuffing without blocking normal sign-in.
- *Pro upgrade path:* **Super Bot Fight Mode** would let you keep Bot Fight Mode
  on *and* allow verified/AI bots granularly (Definitely automated = Block,
  Verified + AI = Allow), plus Managed Challenge on rate limiting and managed WAF
  rulesets.

## 3. Verify after cutover

```bash
# AI crawler should get 200 (allowed), not 403/503/challenge:
curl -sI -A "GPTBot/1.1 (+https://openai.com/gptbot)" https://steadyripple.app/ | head -1
curl -sI -A "ClaudeBot/1.0" https://steadyripple.app/ | head -1

# empty user-agent should be challenged (403 cf-mitigated: challenge):
curl -sI -A "" https://steadyripple.app/ | grep -iE "^HTTP|cf-mitigated"

# robots and sitemap reachable (after the SEO branch is deployed):
curl -sI https://steadyripple.app/robots.txt | head -1
curl -s  https://steadyripple.app/robots.txt
```

**Observed on the live edge (2026-12-22):** `GPTBot` → `200`, `ClaudeBot` →
`200`, normal browser UA → `200`, empty user agent → `403 cf-mitigated:
challenge`. Exactly the intended allow-AI / block-bad behaviour.

Also confirm the app still loads for a normal browser, and watch **Security →
Events** for a few minutes to see what's being challenged vs allowed.

## Order matters

The **allow** rule (step 1) must sit **above** the **block** rules (step 2) so a
verified/AI crawler is matched and skipped before the malicious-bot net runs.
