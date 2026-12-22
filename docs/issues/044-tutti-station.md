# 044 — Receive Tutti telemetry and send signed commands

**Status:** Completed · **Type:** Slice · **Journey:** J32 · **Effort:** 3 days

## Goal

An operator can follow a configured Tutti node and send a permitted command, then distinguish admission from the final outcome. Existing chat clients keep their direct connection.

## Requirements

- [L2-045](../specs/L2.md#l2-045-node-telemetry) — Node telemetry
- [L2-046](../specs/L2.md#l2-046-operator-commands) — Operator commands

## Design

- [Operate a Tutti node](../detailed-designs/operations/operate-node/README.md)

## Definition of done

- [x] 1. L1/L2 requirements added or updated
- [x] 2. Journeys updated at start
- [x] 3. N/A — Backend and Angular service only, no screens.
- [x] 4. N/A — No visual states to mock.
- [x] 5. N/A — No components or tokens change.
- [x] 6. Detailed design written
- [x] 7. Acceptance tests written and passing
- [x] 8. Requirement statuses, journeys and this issue's status updated

## Notes

Keep dependencies pointing inward under Clean Architecture. Give each type its own file.

Use the [generated Station packages](https://github.com/QuinntyneBrown/tutti-protocol/tree/746083604852f09cbd1cad26faa86bcf8d8589ec/generated/packages) for both ends of the bridge. Tutti exposes UDP on the node. Its operator privileges are separate from a job client's token.

## Verification

On 2026-12-22 the first run returned HTTP 404 on negotiation. With authentication in place, no samples arrived until the UDP receiver ran. The command tests first reported a missing hub method. The Angular service initially accepted a job credential and could not send. A malformed escaped string then exposed a lost batch, and disconnect after admission exposed a missing Unknown event. Each case passed after its fix.

The isolated issue 044 checkout passed `npm test` with six UDP and SignalR cases, four tooling cases and ten Angular tests. The trace covered 156 criteria with zero gaps. Both production builds and the end-to-end TypeScript check passed.

Chromium 161.0.8219.4 exercised the service through the development proxy and bridge against [Tutti 9c0b96e](https://github.com/QuinntyneBrown/tutti/commit/9c0b96ea057f3d71bc5ab9e0c9495be3cab4ac4f) with temporary storage, loopback sockets and disposable credentials. All 20 groups arrived. StartNode returned Accepted then Completed. Tutti refused ProbeAgents with Forbidden. Controlled packets covered failures, timeouts, malformed data and reply isolation. No job ran. See [station setup and rollback](../station.md).
