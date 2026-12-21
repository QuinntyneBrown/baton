# 042 — Prove the complete workflow on local Tutti

**Status:** Completed · **Type:** Slice · **Journey:** J31 · **Effort:** 2 days

## Goal

A maintainer can reproduce the user journeys on a deployed release candidate.

## Requirements

- [L2-044](../specs/L2.md#l2-044-acceptance-test-traceability) — Acceptance test traceability
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation
- [L2-018](../specs/L2.md#l2-018-submission-lifecycle) — Submission lifecycle
- [L2-024](../specs/L2.md#l2-024-live-events-and-clock) — Live events and clock
- [L2-025](../specs/L2.md#l2-025-successful-results) — Successful results

## Design

- [Protect a session](../detailed-designs/connection/protect-session/README.md)
- [Submit a job](../detailed-designs/authoring/submit-job/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Review an outcome](../detailed-designs/execution/review-outcome/README.md)
- [Verify behaviour](../detailed-designs/operations/verify-behaviour/README.md)

## Acceptance

Run the live matrix in the plan against both exact HTTPS origins with real test clients and worker. Capture redacted build, case and outcome evidence, including a fresh browser and reload. Fail on skipped live checks, unexpected interception or residual private data.

## Definition of done

Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. N/A — Verification and release tooling only.
- [x] 4. N/A — Verification and release tooling only.
- [x] 5. N/A — Verification and release tooling only.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [041](041-stream-budgets.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

2026-12-20, production 0.1.42, Chrome 159, Tutti 0.1.74. Live https://baton.local to https://tutti.local using a local Codex worker. A real stream did not reconnect on browser offline. After aborting that read, the same test resumed by cursor with no duplicated event, retained edits and sent only on explicit activation. Verified fresh login, reload, version, replacement, two tabs, second profile, revocation, cleared storage, text and schema output, copy, scheduling, temporary Git checkout without push, capability matching, blocked dependencies, deduplication, failed checkout, cancellation, editable reuse, foreground alerts, native background notification, denied microphone and typing fallback, both themes, keyboard, mobile and Guidepup virtual reader. No HTTP substitution. Temporary clients revoked. Ledger retains test jobs. Missing evidence checker failed before implementation. npm test, build, 51 browser tests, release trace and complete live matrix passed. Restore the preceding web root for rollback.
