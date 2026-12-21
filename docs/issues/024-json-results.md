# 024 — Request and copy structured output

**Status:** Open · **Type:** Slice · **Journey:** J19 · **Effort:** 2 days

## Goal

A user can get a schema-checked JSON result and copy its data.

## Requirements

- [L2-016](../specs/L2.md#l2-016-output-and-deduplication) — Output and deduplication
- [L2-018](../specs/L2.md#l2-018-submission-lifecycle) — Submission lifecycle
- [L2-025](../specs/L2.md#l2-025-successful-results) — Successful results
- [L2-037](../specs/L2.md#l2-037-untrusted-data-and-privacy) — Untrusted data and privacy

## Design

- [Receive job updates](../detailed-designs/workspace/receive-updates/README.md)
- [Configure a job](../detailed-designs/authoring/configure-job/README.md)
- [Submit a job](../detailed-designs/authoring/submit-job/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Review an outcome](../detailed-designs/execution/review-outcome/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)

## Acceptance

Compare text without schema with missing, malformed and valid JSON schema submissions. Run a structured job and check confirmed schema status, formatting and clipboard fidelity. Preserve valid data when JSON is malformed.

## Definition of done

Mark steps that don't apply as N/A, with the reason.

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and passing
- [ ] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [016](016-text-result.md), [021](021-title-kind.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
