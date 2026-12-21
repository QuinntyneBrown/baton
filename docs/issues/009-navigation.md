# 009 — Navigate a guarded workspace

**Status:** Open · **Type:** Slice · **Journey:** J14 · **Effort:** 2 days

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

- [ ] 1. L1/L2 requirements added or updated
- [ ] 2. Journeys updated at start
- [ ] 3. [Baton design system](../design-system/README.md) reviewed (UI)
- [ ] 4. HTML mocks match the design (UI)
- [ ] 5. Design system updated (UI)
- [ ] 6. Detailed design written
- [ ] 7. Acceptance tests written and passing
- [ ] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Depends on [008](008-connection.md). Follow the [increment cycle](../implementation-plan.md#increment-cycle) and record evidence for this slice before closing.
