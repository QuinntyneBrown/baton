# Adapt the workspace

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

Baton presents the same job controls on phones and desktop displays. A focus origin identifies the control that opens a dialog. Restoring that origin lets keyboard users resume their task.

## Description

- **`WorkspaceFrame`** — arranges navigation and main content. Its entry point is `resize(width: number): void`.
- **`FocusManager`** — coordinates modal focus and announcements. Its entry point is `restore(): void`.
- **`LayoutState`** — tracks the current presentation. Its entry point is `mode(): LayoutMode`.

The frame loads the [Baton design system](../../../design-system/README.md) tokens before component styles. Dark is the default. Theme roles preserve text contrast of 4.5 to 1 and large text, focus and control contrast of 3 to 1. Status pairs text with a symbol. Reduced motion replaces continuous animation with static feedback.

Below 768 px the frame stacks controls and collapses navigation. At 768–991 px navigation collapses when space runs short. At 992 px and above the sidebar sits beside the main column. Local code scrolling, wrapping IDs and scrollable dialog bodies preserve reachable actions. Tests cover 320, 575, 576, 767, 768, 991, 992, 1199, 1200 and 1440 px.

A skip link targets the main region. Named buttons and associated errors expose actions and corrections. The live region announces status transitions without reading every clock tick. A modal contains Tab traversal and restores focus on close. A removed trigger falls back to the next logical control.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-038` | `L1-014` | Apply the viewport matrix to every page, state, dialog, banner and toast in the manifest. |
| `L2-039` | `L1-014` | Use the Baton mark and wordmark from the brand reference and support both mock palettes. |
| `L2-040` | `L1-014` | Provide meaningful structure and predictable focus throughout the workspace. |

## Diagrams

### System context

The browser reports viewport and focus changes. Baton presents the result to the baton user.

![System context — Adapt the workspace](diagrams/c4-context.png)

### Containers

The Angular application calls browser APIs directly.

![Containers — Adapt the workspace](diagrams/c4-container.png)

### Components

`WorkspaceFrame` arranges navigation and main content. `FocusManager` coordinates modal focus and announcements.

![Components — Adapt the workspace](diagrams/c4-component.png)

### Class structure

`FocusManager` uses `LayoutState`, which tracks the current presentation.

![Class structure — Adapt the workspace](diagrams/class-structure.png)

### Behaviour — Adapt layout

The frame changes layout without replacing the active input.

![Behaviour — Adapt layout — Adapt the workspace](diagrams/sequence-adapt-layout.png)

### Behaviour — Manage focus

The modal owns keyboard focus only while open.

![Behaviour — Manage focus — Adapt the workspace](diagrams/sequence-manage-focus.png)

A native toggle after the main region exposes Light theme and its pressed state. Apply the theme to the document root so dialogs inherit the same palette. Save only the palette name in local storage, independently of the verified session. Fall back to dark when storage is unavailable and keep the toggle functional in memory.

## Layout audit

Render each manifest state at every boundary width with long text. Test scroll width, dialog action reachability, fixed notices and keyboard focus in the deployed application. Capture both palettes for comparison with the corresponding HTML references.

## Keyboard and announcements

Use modal dialog focus containment and native Escape return. Expose validation through aria-invalid with descriptions resolving to visible messages, including errors inside dialogs. Keep a mounted polite region for new alerts, separate from the elapsed time. Inspect each manifest state with reduced motion and both palettes and test keyboard traversal against the accessible names. Verify announcements separately with a screen reader.
