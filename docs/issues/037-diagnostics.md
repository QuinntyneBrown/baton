# 037 — Diagnose request failures privately

**Status:** Completed · **Type:** Slice · **Journey:** J30 · **Effort:** 2 days

## Goal

Maintainers can correlate failures with the deployed version without reading job content.

## Requirements

- [L2-043](../specs/L2.md#l2-043-operational-diagnostics) — Operational diagnostics
- [L2-037](../specs/L2.md#l2-037-untrusted-data-and-privacy) — Untrusted data and privacy

## Design

- [Receive job updates](../detailed-designs/workspace/receive-updates/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Review an outcome](../detailed-designs/execution/review-outcome/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)

## Acceptance

Exercise identity, submission, cancellation and reconnect failures and recovery. Inspect allowlisted local fields, timings and counts. Verify version against artifact metadata and test marker absence from diagnostics including raw URLs and errors.

## Definition of done

Mark steps that don't apply as N/A, with the reason.

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. N/A — Local performance entries only.
- [x] 4. N/A — No diagnostic UI added.
- [x] 5. N/A — No visual changes.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [036](036-isolation.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.38. Missing performance entries failed first. npm test, production build and seven targeted cases passed. Verified operation metadata, version and redaction. Native performance clock checked separately from deterministic backoff. Restore prior wwwroot to roll back.
