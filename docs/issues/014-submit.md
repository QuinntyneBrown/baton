# 014 — Submit once and open the accepted job

**Status:** Completed · **Type:** Slice · **Journey:** J03 · **Effort:** 3 days

## Goal

A deliberate send opens the real job and preserves uncertain drafts.

## Requirements

- [L2-018](../specs/L2.md#l2-018-submission-lifecycle) — Submission lifecycle
- [L2-017](../specs/L2.md#l2-017-draft-validation) — Draft validation
- [L2-009](../specs/L2.md#l2-009-prompt-entry-and-starters) — Prompt entry and starters
- [L2-022](../specs/L2.md#l2-022-thread-identity-and-loading) — Thread identity and loading
- [L2-036](../specs/L2.md#l2-036-credential-boundaries) — Credential boundaries

## Design

- [Verify a client](../detailed-designs/connection/verify-client/README.md)
- [Protect a session](../detailed-designs/connection/protect-session/README.md)
- [Compose a prompt](../detailed-designs/authoring/compose-prompt/README.md)
- [Submit a job](../detailed-designs/authoring/submit-job/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)

## Acceptance

Run a harmless text job on the test worker. Assert one POST /api/jobs on repeated activation, 202 routing, queued state and reset of only the submitted revision. Exercise length limits, safe server corrections and a lost response with history review and no automatic retry.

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

Depends on [011](011-thread.md), [013](013-compose.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.15. Pending-state test failed before implementation. npm test, production build, all 18 browser cases and isolated Tutti submission passed. Verified one POST, 202, draft reset, review after response loss, later edits and client isolation. Roll back with prior wwwroot.
