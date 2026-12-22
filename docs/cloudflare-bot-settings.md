# Cloudflare bot settings — step by step

How to configure the Cloudflare zone (the custom domain in front of Vercel) to
**allow AI crawlers** (for AEO) while **blocking malicious bots** (req #5 and #6).
Decision and rationale: [ADR-0011](adr/0011-cloudflare-bot-management.md).

> These are dashboard settings, not code. Apply them on the Cloudflare zone for
> your domain. Where a step is plan-dependent, both the Free and Pro paths are
> given.

## 0. Prerequisite — put the domain on Cloudflare (proxied)

1. In Cloudflare, **Add a site** for your domain and move its nameservers to
   Cloudflare (Cloudflare shows the two to set at your registrar).
2. Add a DNS record pointing the hostname at Vercel (Vercel → Project → Settings →
   Domains shows the exact target, usually a `CNAME` to `cname.vercel-dns.com`).
   Set it to **Proxied** (orange cloud) — edge controls only apply to proxied
   traffic.
3. In Vercel, add the custom domain to the project so TLS and routing line up.
4. SSL/TLS → set encryption mode to **Full (strict)**.

## 1. Allow AI crawlers (req #5)

**Goal:** GPTBot, ClaudeBot, PerplexityBot, Google-Extended, CCBot, etc. get
`200`, not a challenge.

- **Security → Bots:** if you see **"Block AI bots"** / **"AI Scrapers and
  Crawlers,"** set it to **Allow** (do *not* enable "Block"). This is the single
  most important toggle — leaving it on "Block" silently kills AEO.
- **WAF → Custom rules → Create rule** named `Allow verified + AI bots` and place
  it **first** (rules run top-down):
  - Field **Verified Bot** → *equals* **On**, OR
  - Expression (editor): matches the AI crawler user agents, e.g.
    ```
    (http.user_agent contains "GPTBot") or
    (http.user_agent contains "ClaudeBot") or
    (http.user_agent contains "PerplexityBot") or
    (http.user_agent contains "Google-Extended") or
    (http.user_agent contains "CCBot") or
    (http.user_agent contains "Applebot")
    ```
  - Action: **Skip** → tick **Super Bot Fight Mode** (and "All remaining custom
    rules"), so these crawlers bypass the block rules below.
- Keep the app's `robots.ts` as-is — it already allows all crawlers and only
  disallows the private `/home`, `/list`, `/account`, `/auth/` paths.

## 2. Block malicious bots (req #6)

**Goal:** challenge or block "definitely automated" / abusive traffic without
catching the allowed bots above.

- **Bot Fight Mode:**
  - *Free:* Security → Bots → enable **Bot Fight Mode**.
  - *Pro+:* enable **Super Bot Fight Mode** → set **Definitely automated =
    Block**, **Verified bots = Allow**, and (as in step 1) **AI crawlers = Allow**.
- **WAF → Custom rules** (after the allow rule from step 1):
  - `Block bad bots` — Action **Block**, expression e.g.
    ```
    (cf.client.bot) and not (cf.verified_bot_category in {"Search Engine" "AI Crawler"})
    ```
    or match obvious bad user agents / empty UA on sensitive paths.
- **Rate limiting (Security → Rate limiting rules):** protect the auth path —
  e.g. `/login` and `/auth/*`, **more than 10 requests / 10s per IP → Managed
  Challenge**. This blunts credential-stuffing without blocking normal sign-in.
- **Security Level:** Security → Settings → **Medium** (or higher).
- Optional: **Managed Challenge** for traffic from high-risk ASNs or threat score.

## 3. Verify after cutover

```bash
# AI crawler should get 200 (allowed), not 403/503/challenge:
curl -sI -A "GPTBot/1.1 (+https://openai.com/gptbot)" https://YOUR_DOMAIN/ | head -1
curl -sI -A "ClaudeBot/1.0" https://YOUR_DOMAIN/ | head -1

# robots and sitemap still reachable:
curl -sI https://YOUR_DOMAIN/robots.txt | head -1
curl -s  https://YOUR_DOMAIN/robots.txt
```

Also confirm the app still loads for a normal browser, and watch **Security →
Events** for a few minutes to see what's being challenged vs allowed.

## Order matters

The **allow** rule (step 1) must sit **above** the **block** rules (step 2) so a
verified/AI crawler is matched and skipped before the malicious-bot net runs.
