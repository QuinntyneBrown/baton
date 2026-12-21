# Update the connection

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

The connection page identifies the current client and the last contact with Tutti. An address change reaches the same computer through another name. A replacement token can identify a different client.

## Description

- **`ConnectionPage`** — shows identity and connection health. Its entry point is `check(): void`.
- **`ConnectionEditor`** — compares verified and active identities. Its entry point is `apply(change: Candidate): CheckResult`.
- **`Candidate`** — separates proposed values from saved settings. Its entry point is `matches(id: Guid): boolean`.

At `/connection`, the page shows the full client ID, name, address, masked token, last check, notification switch, sign-out action and build version. A shared health signal keeps navigation and settings consistent. A single pending check disables repeated confirmation.

The editor uses `IdentityCheck` for all candidates. Address confirmation names the destination before sending the current credential. Identity comparison after verification cannot prove ownership before disclosure. The user selects a trusted alias. Token replacement fixes the origin instead. The editor commits the pair only if the active session still matches the editing session. Cancellation invalidates pending callbacks.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-003` | `L1-002` | Expose the active identity and connection health at /connection. |
| `L2-004` | `L1-002` | Allow another HTTPS address for the same Tutti computer. |
| `L2-005` | `L1-002` | Verify a replacement before switching client context. |

## Diagrams

### System context

Tutti checks a candidate connection. Baton presents the result to the baton user.

![System context — Update the connection](diagrams/c4-context.png)

### Containers

The Angular application connects directly to Tutti over HTTPS.

![Containers — Update the connection](diagrams/c4-container.png)

### Components

`ConnectionPage` shows identity and connection health. `ConnectionEditor` compares verified and active identities.

![Components — Update the connection](diagrams/c4-component.png)

### Class structure

`ConnectionEditor` uses `Candidate`, which separates proposed values from saved settings.

![Class structure — Update the connection](diagrams/class-structure.png)

### Behaviour — Check availability

A failed check updates health while preserving the verified settings.

![Behaviour — Check availability — Update the connection](diagrams/sequence-check-availability.png)

### Behaviour — Change address

The editor checks the same client at the confirmed origin.

![Behaviour — Change address — Update the connection](diagrams/sequence-change-address.png)

### Behaviour — Replace token

Successful replacement clears the old client before loading new jobs.

![Behaviour — Replace token — Update the connection](diagrams/sequence-replace-token.png)

The settings view accepts a public identity projection without credentials and emits a check action. Resolve the saved pair for the current generation only. A single check updates a shared status and timestamp without dismantling the page. A transport failure retains the last verified identity. A different ID or explicit 401 invalidates the session. Notifications stay disabled until issue 032.

## Replacement commit

The editor keeps the candidate token inside a masked native dialog. Validate the suffix length before fetching. Commit only if storage generation is unchanged. Abort old operations, reset the job index and notify other tabs with only the new generation. Rebind the sidebar before displaying replacement jobs.

## Trusted alias

Reuse the original address validator. Show the normalized destination before activation. Read the token from the current generation only after confirmation and reject redirects. A failure or a different client ID never commits the candidate.
