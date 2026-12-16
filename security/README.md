# Security

Security documentation for Steady Ripple.

## Contents

| File | What it is |
|---|---|
| [`pentest-report.md`](./pentest-report.md) | **Penetration test report** (OWASP WSTG) — executive summary, scope, rules of engagement, methodology, the 57-case audit matrix, findings, recommendations, and BDD scenarios. |
| [`Network-Security-Research-Report.pages`](./Network-Security-Research-Report.pages) | **Network security research report** (Apple Pages source). Open in Pages to read/edit. |
| [`Network-Security-Research-Report-preview.jpg`](./Network-Security-Research-Report-preview.jpg) | A rendered page preview of the research report, so it can be viewed on GitHub without Pages. |

## Summary of results (2026-11-30)

- **Cross-user data isolation (RLS): proven ✅** — 6/6 checks; a second user cannot read or change another user's items or financial profile (verified at the database layer).
- **3 findings, all Medium/Low, all fixed** — missing security headers (F-01), verbose DB errors (F-02), vulnerable dev dependencies (F-03).
- **Clean:** TLS 1.3 + HSTS preload, no secrets in the client bundle or git history, no XSS sinks, no SQL/command/SSRF surface, unauthenticated API default-denied.

The code remediations shipped on branch `fix/security-headers-and-errors` (PR #1), including a CI dependency-audit gate and a repeatable cross-user RLS regression test (`npm run test:rls`). See [ADR-0005](../docs/adr/0005-security-response-headers.md) for the security-headers decision.

> This is a point-in-time self-assessment, not an independent third-party audit. Absence of a finding is not proof of total security.
