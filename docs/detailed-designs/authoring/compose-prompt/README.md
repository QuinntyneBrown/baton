# Compose a prompt

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

A prompt is the editable instruction for one Tutti job. The same editor serves a new request and a thread. Speech recognition adds text to the draft under the same limits as keyboard input.

## Description

- **`PromptEditor`** — captures keyboard and starter actions. Its entry point is `send(): void`.
- **`DictationSession`** — owns the listening interval. Its entry point is `stop(): void`.
- **`PromptDraft`** — retains editable text and selection. Its entry point is `insert(words: string): void`.

The editor displays the host, client and live count against 65,536 characters. Review, Test and Spec starters fill an empty draft and select the matching kind. Shift+Enter inserts a line break. Enter during input method composition commits text. Other Enter events call the same submission path as Send.

The browser speech adapter checks support before requesting permission. The first use discloses possible external processing. Final transcripts replace the current selection once. Only callbacks carrying the active run ID reach the editor. Stop, Escape, pause, navigation and Send invalidate that ID. Send freezes the visible text before validation. Baton sends no audio to Tutti.

A local count avoids rebuilding the full workspace on edits. The proposed 95th percentile limit is 100 ms over 100 edits near the character limit.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-009` | `L1-004` | Provide a shared multiline composer with a live character count. |
| `L2-010` | `L1-004` | Use browser speech recognition only after an explicit user action. |
| `L2-011` | `L1-004` | Keep keyboard composition usable when speech input fails. |
| `L2-041` | `L1-015` | Measure client work separately from Tutti latency using the proposed benchmark below. |

## Diagrams

### System context

The browser provides optional speech recognition. Baton presents the result to the baton user.

![System context — Compose a prompt](diagrams/c4-context.png)

### Containers

The Angular application calls browser APIs directly.

![Containers — Compose a prompt](diagrams/c4-container.png)

### Components

`PromptEditor` captures keyboard and starter actions. `DictationSession` owns the listening interval.

![Components — Compose a prompt](diagrams/c4-component.png)

### Class structure

`DictationSession` uses `PromptDraft`, which retains editable text and selection.

![Class structure — Compose a prompt](diagrams/class-structure.png)

### Behaviour — Edit a draft

A starter inserts editable content without submitting a job.

![Behaviour — Edit a draft — Compose a prompt](diagrams/sequence-edit-a-draft.png)

### Behaviour — Dictate text

Support and permission checks precede listening.

![Behaviour — Dictate text — Compose a prompt](diagrams/sequence-dictate-text.png)

### Behaviour — Stop listening

Invalidating the run protects subsequent edits from late results.

![Behaviour — Stop listening — Compose a prompt](diagrams/sequence-stop-listening.png)

## Keyboard implementation

A shared Angular composer uses a native textarea and stores an optional title override separately. Undefined follows the first line. An empty override stays empty. The key handler leaves composing events and Shift+Enter to the browser.

## Browser recognition

Feature-detect SpeechRecognition and webkitSpeechRecognition. First use requires a disclosure and Start action. Hold one recognizer per mounted editor, accept each final index once, and invalidate listeners before abort. Use native selection offsets and restore the caret after input.
