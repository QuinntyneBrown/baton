# Operate a Tutti node

## Overview

A station observes one Tutti node and requests operator actions. The node exchanges UDP datagrams. A browser reaches the station through SignalR. The application process identifier (APID) selects a packet's meaning. An operator credential grants station access independently of any job session.

## Description

- **Domain** defines `NodeCommand`, `CommandReply` and `TelemetryFrame`. Command rules check the parameter shape. Tutti checks the contents of job drafts and settings.
- **Application** owns the `INodeLink` port. `CommandDispatcher` enforces grants and reserves one in-flight request, matching Tutti's single slot. It routes an optional admission and one outcome to the caller. Expiry yields `Unknown`. Disconnection releases the slot. Neither path retries.
- **Infrastructure** implements the port with `UdpNodeLink`. A connected socket selects the configured peer in both directions. The generated Station codec checks framing and MTU. The adapter checks the node UUID, decodes state and events with `DeserializeEnvelope` and decodes replies with the typed codec. A 14-bit counter wraps per command stream. HMAC-SHA256 covers the raw parameters that the generated `CommandPacket` writes.
- **API** composes the projects. A loopback endpoint checks a separate bearer credential on every SignalR request. `StationHub` accepts an unsigned intent with empty operator and MAC fields. Only the server supplies those fields. `NodeReceiver` routes APID 22 to the dispatcher. A bounded queue batches telemetry for authenticated subscribers and discards the oldest samples under pressure.
- **Angular** exposes the opt-in `StationService`. The generated `MessageClient` sends commands and receives typed responses. APIDs 1–21 use a separate `Telemetry` event because the package has no typed state groups. Long polling keeps the credential in the authorization header. The service retains no history and removes subscriptions on disconnect.

UDP supplies neither delivery guarantees nor authenticated telemetry. Deployment uses loopback or a protected network. An unknown outcome calls for checking APID 20 and the node before issuing another command. The existing job path has no station dependency.

## Requirements

| L2 ID | Refines (L1) | Requirement |
|---|---|---|
| `L2-045` | `L1-017` | Baton shall receive state and failure events from one configured Tutti node through an optional authenticated bridge using the generated Station packages. |
| `L2-046` | `L1-017` | Baton shall send explicitly requested, authorized commands to the configured node and correlate command replies with the initiating connection. |

## Diagrams

The operator and the job client hold separate credentials.

![Station context](diagrams/c4-context.png)

The browser keeps the direct job route alongside the optional station.

![Deployment](diagrams/c4-container.png)

The dispatcher depends on an application port. The UDP adapter implements it.

![Station components](diagrams/c4-component.png)

The socket is shared between sending commands and receiving replies.

![Types and ownership](diagrams/classes.png)

A malformed frame has no effect on later samples.

![Receiving telemetry](diagrams/receive.png)

The invocation ends after a rejection, terminal response or local deadline.

![Sending a command](diagrams/command.png)
