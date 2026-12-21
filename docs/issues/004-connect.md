# 004 — Enter the workspace after verification

**Status:** Completed · **Type:** Slice · **Journey:** J01 · **Effort:** 2 days

## Goal

A valid connection opens a private new-job page and survives reload.

## Requirements

- [L2-001](../specs/L2.md#l2-001-connection-form) — Connection form
- [L2-002](../specs/L2.md#l2-002-authentication-outcomes) — Authentication outcomes
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation
- [L2-036](../specs/L2.md#l2-036-credential-boundaries) — Credential boundaries

## Design

- [Verify a client](../detailed-designs/connection/verify-client/README.md)
- [Protect a session](../detailed-designs/connection/protect-session/README.md)

## Acceptance

Finish the form guidance and inline validation. Save only a verified pair, show the name for 600 ms and open /new. Guard private routes before rendering or fetching, recheck on restart and test slow or rejected restore with no private flash.

## Definition of done

Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [x] 4. HTML mocks match the design (UI)
- [x] 5. N/A — Reuse the existing design system styles and tokens.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [003](003-live-identity.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

[Magic Patterns access states](https://www.magicpatterns.com/os/jfw7pqSfpTiVt7hto7gYNw?file=bZFtm5YxMveLqr6XL7XXLc) · [Connect](../mocks/pages/connect/default.html) · [Confirmation](../mocks/pages/connect/success.html) · [Workspace](../mocks/pages/new-job/default.html). Reuse the design system hero and form. Composer controls arrive with 013.

2026-12-20, Chrome 0.1.3. Before implementation /new resolved to / instead of /connect. Controlled tests now cover the confirmation interval, delayed 401, no private flash and removal on rejection. Both live clients passed reload. npm test, production build and three browser tests passed. Roll back using the previous static build.
