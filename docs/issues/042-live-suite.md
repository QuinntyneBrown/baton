# 042 — Prove the complete workflow on local Tutti

**Status:** Open · **Type:** Slice · **Journey:** J31 · **Effort:** 2 days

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

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. N/A — Verification and release tooling only.
- [ ] 4. N/A — Verification and release tooling only.
- [ ] 5. N/A — Verification and release tooling only.
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and passing
- [ ] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [041](041-stream-budgets.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
