# 006 — Forget this device even offline

**Status:** Completed · **Type:** Slice · **Journey:** J20 · **Effort:** 2 days

## Goal

A user can leave a shared device while work continues remotely.

## Requirements

- [L2-006](../specs/L2.md#l2-006-local-sign-out) — Local sign-out
- [L2-035](../specs/L2.md#l2-035-session-and-client-isolation) — Session and client isolation
- [L2-036](../specs/L2.md#l2-036-credential-boundaries) — Credential boundaries

## Design

- [Verify a client](../detailed-designs/connection/verify-client/README.md)
- [Protect a session](../detailed-designs/connection/protect-session/README.md)

## Acceptance

Confirm host and consequences, test Stay signed in, busy and signed-out states. Clear storage and private views across tabs, Back and delayed requests. Establish teardown hooks and retest with a running job and dictation when available.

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

Depends on [004](004-connect.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.5 on 2026-12-20 initially lacked the sign-out trigger. All six browser cases now pass, including offline removal for real client A, modal dismissal, cross-tab cleanup, Back, reload and delayed verification. npm test and production build passed. Reuse the sign-out dialog and signed-out Connect mocks. Retest cancellation hooks with 015 and 033 when streaming and microphone access exist. Roll back via the previous wwwroot.

The 0.1.7 repeat exposed a focus check that detached the dialog and a skip link that resolved against the document base, reloading the second tab. Keep the fragment on the current path and suppress foreground checks offline and during confirmation. All seven browser cases and six consecutive offline repetitions passed after the fix.
