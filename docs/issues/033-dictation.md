# 033 — Dictate into either composer

**Status:** Open · **Type:** Slice · **Journey:** J28 · **Effort:** 3 days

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

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and passing
- [ ] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [026](026-dependencies.md), [020](020-offline.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
