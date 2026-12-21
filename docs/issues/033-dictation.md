# 033 — Dictate into either composer

**Status:** Completed · **Type:** Slice · **Journey:** J28 · **Effort:** 3 days

## Goal

Writers can add speech at the cursor or continue typing when recognition fails.

## Requirements

- [L2-010](../specs/L2.md#l2-010-dictation-lifecycle) — Dictation lifecycle
- [L2-011](../specs/L2.md#l2-011-dictation-fallback) — Dictation fallback
- [L2-037](../specs/L2.md#l2-037-untrusted-data-and-privacy) — Untrusted data and privacy
- [L2-006](../specs/L2.md#l2-006-local-sign-out) — Local sign-out

## Design

- [Protect a session](../detailed-designs/connection/protect-session/README.md)
- [Receive job updates](../detailed-designs/workspace/receive-updates/README.md)
- [Compose a prompt](../detailed-designs/authoring/compose-prompt/README.md)
- [Follow a job](../detailed-designs/execution/follow-job/README.md)
- [Review an outcome](../detailed-designs/execution/review-outcome/README.md)
- [Diagnose failures](../detailed-designs/operations/diagnose-failures/README.md)

## Acceptance

Disclose external processing before permission. Exercise an actual supported browser and controlled denied, unsupported and retry cases. Check insertion, counts, pause, Escape, navigation, sign-out, late results and explicit Send once. Confirm no audio reaches Tutti.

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

Depends on [026](026-dependencies.md), [020](020-offline.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.34. Missing Dictate and a late transcript on navigation failed first. npm test, production build and four browser cases passed. Used real Chrome permission denial with microphone blocked and controlled transcripts for successful insertion, stop, submit, navigation and logout. Restore prior wwwroot to roll back.
