# 001 — Track acceptance evidence from the first test

**Status:** Completed · **Type:** Slice · **Journey:** J31 · **Effort:** 2 days

## Goal

Maintainers can see exactly which numbered criteria have working evidence.

## Requirements

- [L2-044](../specs/L2.md#l2-044-acceptance-test-traceability) — Acceptance test traceability

## Design

- [Verify behaviour](../detailed-designs/operations/verify-behaviour/README.md)

## Acceptance

Index the L2 criteria and mock manifest, add repeatable test and production build commands, and check test headers. Prove an unknown ID and a missing case fail, baseline outstanding cases explicitly and ratchet the list down. Capture red then green for the connection test.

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

Start here. Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Evidence (2026-12-20) — The connection case initially failed on the absent address input, then passed after the form was wired. Both trace cases failed with missing expected exceptions before validation and passed after. Run `npm test`, `npm run coverage` and `node tools/trace.mjs --release` for the strict gate. The initial inventory contains 144 open case mappings and 60 mock states. L2-044.3 requires per-issue red and green run evidence throughout delivery.
