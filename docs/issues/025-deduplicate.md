# 025 — Reuse matching unfinished jobs

**Status:** Open · **Type:** Slice · **Journey:** J19 · **Effort:** 1 day

## Goal

Users can reopen a matching job without duplicate history rows.

## Requirements

- [L2-016](../specs/L2.md#l2-016-output-and-deduplication) — Output and deduplication
- [L2-018](../specs/L2.md#l2-018-submission-lifecycle) — Submission lifecycle
- [L2-019](../specs/L2.md#l2-019-history-and-totals) — History and totals

## Design

- [Find jobs](../detailed-designs/workspace/find-jobs/README.md)
- [Configure a job](../detailed-designs/authoring/configure-job/README.md)
- [Submit a job](../detailed-designs/authoring/submit-job/README.md)

## Acceptance

Verify exact and absent keys on the wire. Send twice while unfinished, inspect the returned ID and deduplicated indicator, then change kind. Check one matching thread and row and a separate different-kind job.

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

Depends on [024](024-json-results.md), [018](018-refresh-jobs.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
