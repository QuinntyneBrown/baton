# 009 — Navigate a guarded workspace

**Status:** Completed · **Type:** Slice · **Journey:** J14 · **Effort:** 2 days

## Goal

People can move among New job, Connection and history and recover from unknown URLs.

## Requirements

- [L2-007](../specs/L2.md#l2-007-workspace-navigation) — Workspace navigation
- [L2-038](../specs/L2.md#l2-038-responsive-workspace) — Responsive workspace
- [L2-040](../specs/L2.md#l2-040-keyboard-and-assistive-technology) — Keyboard and assistive technology

## Design

- [Navigate the workspace](../detailed-designs/workspace/navigate-workspace/README.md)
- [Adapt the workspace](../detailed-designs/workspace/adapt-workspace/README.md)

## Acceptance

Build the collapsible shell, skip link and active route selection. Test the 404 actions while signed in and out and a narrow viewport. Enable history links with the next slice and job links with detail, avoiding dead controls.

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

Depends on [008](008-connection.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.

Chrome 0.1.10 on 2026-12-20. Missing URL initially displayed Connect. Signed-in and signed-out recovery, 320–1440 px navigation, Escape, history and real client A recovery passed. npm test, production build and nine Chrome tests passed. All jobs and thread links are reserved for 010 and 011. Roll back via previous wwwroot.
