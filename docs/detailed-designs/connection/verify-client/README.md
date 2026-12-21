# Verify a client

## Overview

Baton is a browser client for Tutti, the service that runs jobs on connected computers.

A client token identifies the set of jobs a device can access. The connection screen checks that token against an explicitly selected Tutti address before opening private views.

## Description

- **`ConnectPage`** — collects the address and masked token. Its entry point is `connect(): void`.
- **`IdentityCheck`** — validates the origin and gates retries. Its entry point is `verify(input: Credentials): CheckResult`.
- **`CredentialPair`** — holds the candidate address and secret. Its entry point is `validate(): FieldError[]`.

The form at `/connect` starts with `https://tutti.local` and explains token creation under Clients & network. Closing the form resets the reveal control. The validator accepts an HTTPS origin with an optional port and no user information, extra path, query or fragment. It checks the literal `tutti_` prefix and 43 non-whitespace characters before any network activity.

`IdentityCheck` accepts one pending check. Its fetch adapter rejects redirects and sends the token only in the authentication header. Use Authorization with the Bearer scheme and omit cookies. A Tutti client token must list the exact Baton HTTPS origin. The local acceptance fixture creates two temporary clients from an isolated Tutti owner context, then revokes only those clients in cleanup. Browser pages use separate empty contexts and never receive the owner cookie. Only successful checks reach the device credential store. A rejected candidate never replaces an active session.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-001` | `L1-001` | At /connect, explain how to obtain a client token, where it stays and whose jobs it grants access to. |
| `L2-002` | `L1-001` | Only a successful identity check establishes a session. |
| `L2-036` | `L1-013` | Keep the token on this device and transmit it only to the explicitly selected Tutti origin. |

## Diagrams

### System context

Tutti verifies a client token. Baton presents the result to the baton user.

![System context — Verify a client](diagrams/c4-context.png)

### Containers

The Angular application connects directly to Tutti over HTTPS.

![Containers — Verify a client](diagrams/c4-container.png)

### Components

`ConnectPage` collects the address and masked token. `IdentityCheck` validates the origin and gates retries.

![Components — Verify a client](diagrams/c4-component.png)

### Class structure

`IdentityCheck` uses `CredentialPair`, which holds the candidate address and secret.

![Class structure — Verify a client](diagrams/class-structure.png)

### Behaviour — Verify credentials

The form keeps invalid input local and opens the workspace after verification.

![Behaviour — Verify credentials — Verify a client](diagrams/sequence-verify-credentials.png)

### Behaviour — Recover from rejection

A retry deadline prevents repeated requests during the server’s cooldown.

![Behaviour — Recover from rejection — Verify a client](diagrams/sequence-recover-from-rejection.png)

Use an absolute Retry-After deadline, rounded up to whole seconds. Check it both when submitting and when updating the display. Editing inputs cannot bypass the deadline. A foreground return rechecks the current identity. On active rejection remove the record and present Sign in again with no private content. A failed candidate only marks the input.
