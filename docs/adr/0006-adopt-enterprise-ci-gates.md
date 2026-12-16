# ADR-0006: Adopt the enterprise-software-AI-skills CI gates

- **Status:** Accepted
- **Date:** 2026-12-16

## Context

Steady Ripple handles people's financial data, so we want its changes held to
consistent security, architecture, and compliance standards automatically, not by
memory. The `enterprise-software-AI-skills` project ships a set of installable CI
"gates" (OWASP lints, migration safety, PII classification, architecture checks,
reference-link and manifest integrity, etc.) via its `esk-genesis` installer. We
already had a lightweight `ci.yml` (lint, type-check, build), but nothing that
gated security, data-classification, or architectural drift.

## Options considered

- **Keep only the existing `ci.yml`** — simplest, but no security / architecture /
  compliance gating; standards rely on reviewer memory.
- **Adopt the enterprise gates via `esk-genesis` (chosen)** — many more checks and a
  one-time cleanup of pre-existing findings, but the standards are then enforced on
  every change instead of remembered.

## Decision

We installed the enterprise gates (`esk-genesis` @1.3.3) with code-owner review
(`@camcamrg`) over the gate files. The four pre-existing findings were resolved with
each gate's intended mechanism, not by weakening a gate:

- `data-map.json` classifies the profiles PII/financial columns with a lawful basis
  and retention (satisfies `untagged-pii` and `retention-basis`).
- `arch-gate.waivers.json` holds expiring, reasoned waivers for three deliberate
  empty-catch no-ops (storage/cookie fallbacks).
- Inline `owasp-lint:ignore` reasons on the two Supabase session-cookie lines in
  `proxy.ts` (attributes are set by `@supabase/ssr`), and a `migration-safety:ignore`
  reason on the initial-migration index (a brand-new, empty table).

## Consequences

- **Easier / better:** every PR now runs OWASP, migration-safety, PII/retention, and
  architecture gates; a data inventory (`data-map.json`) now exists.
- **Harder / trade-offs:** an admin must make the `enterprise-gates` check *required*
  in branch protection for it to actually block merges, and enable "require
  code-owner review"; a pre-push hook now runs the offline gates before each push;
  the arch-gate waivers expire 2027-06-16 and must be revisited then.
- **Next steps:** enable the required status check + code-owner review on the default
  branch; keep gates current with `esk-genesis` after an upstream update.
