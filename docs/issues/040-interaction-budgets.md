# 040 — Keep large histories and drafts responsive

**Status:** Completed · **Type:** Slice · **Journey:** J15 · **Effort:** 2 days

## Goal

Users get prompt feedback during search, navigation, sending and typing.

## Requirements

- [L2-041](../specs/L2.md#l2-041-interaction-budgets) — Interaction budgets

## Design

- [Navigate the workspace](../detailed-designs/workspace/navigate-workspace/README.md)
- [Find jobs](../detailed-designs/workspace/find-jobs/README.md)
- [Compose a prompt](../detailed-designs/authoring/compose-prompt/README.md)
- [Submit a job](../detailed-designs/authoring/submit-job/README.md)

## Acceptance

Run the production benchmark in L2 with 1,000 rows and 100 samples per interaction. Record nearest-rank paint p95 for search/filter, navigation/submission and near-limit edits. Fix regressions above 200, 150 and 100 ms respectively.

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

Depends on [039](039-accessibility.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Production 0.1.41. Trace check failed for L2-041.1 and .2 before adding benchmark discovery. The existing UI passed without tuning. Four vCPUs and 8 GiB, Ubuntu 24.04, Chromium 161, 1440 × 900, 1,000 controlled jobs, warm cache and 100 samples per case. Search p95 59.9 ms, navigation 35.2 ms, near-limit edit 35.7 ms. npm test and production build passed. Reproduce with npm run benchmark in frontend after building and installing Playwright Chromium. No runtime rollback required.
