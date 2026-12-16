# ADR-0005: Add security response headers (CSP in Report-Only first)

- **Status:** Accepted
- **Date:** 2026-11-30

## Context

A security audit (OWASP Web Security Testing Guide) found that the live app sent
only one security header — HSTS (added by Vercel). It had no Content-Security-Policy,
X-Frame-Options, X-Content-Type-Options, Referrer-Policy, or Permissions-Policy
(audit finding F-01). Because the app holds sensitive financial data, these gaps
allow clickjacking (the app could be framed and a signed-in user tricked into
clicking) and remove the browser-level safety net that would contain any future
cross-site scripting (XSS) bug.

## Options considered

- **Do nothing / rely on framework defaults** — simplest, but leaves clickjacking
  open and gives XSS no in-browser containment.
- **Enforce a strict CSP immediately** — strongest protection, but Material UI /
  Emotion inject inline styles and Next.js injects an inline bootstrap script, so a
  strict policy can silently break the app unless we first move to script nonces.
  Shipping it blind is risky.
- **Add the safe headers as enforcing, plus CSP in Report-Only first (chosen)** —
  ship clickjacking / MIME-sniffing / referrer / permissions protection now, and
  run CSP in observe-only mode so we can see what it would block before enforcing.

## Decision

We will add a `headers()` block in `next.config.ts` that applies to every route.
X-Frame-Options, X-Content-Type-Options, Referrer-Policy, and Permissions-Policy are
enforced immediately. The Content-Security-Policy ships as
`Content-Security-Policy-Report-Only` so it reports violations instead of blocking;
we flip it to the enforcing `Content-Security-Policy` once real use shows a clean
console. HSTS stays as Vercel provides it, so we don't duplicate it.

We picked Report-Only first because it gives us real protection today without the
risk of breaking MUI or Next in production before we've seen what a strict policy
would block.

## Consequences

- **Easier / better:** clickjacking is blocked, MIME-sniffing is off, referrers are
  trimmed, and unused device APIs (camera/mic/geolocation) are disabled. CSP is
  observable before it can break anything.
- **Harder / trade-offs:** the CSP is not yet enforcing, so it isn't protecting
  against XSS *yet* — someone has to review the violation reports and flip it on.
  The current policy still allows `'unsafe-inline'` scripts; dropping that needs a
  nonce-based `script-src` later.
- **Next steps:** use the app, watch the console for CSP violation reports, tighten
  `script-src` to a nonce, then rename the header to enforce the policy.
