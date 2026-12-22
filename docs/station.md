# Connect Baton to a Tutti node

[Issue 044](issues/044-tutti-station.md) adds a C# bridge and an injectable Angular service. Start the bridge separately for operator traffic. The chat UI continues to call Tutti directly. No station starts or connects with a regular job session.

The [design](detailed-designs/operations/operate-node/README.md) separates the domain, application port, UDP adapter and SignalR host. The repository includes the unmodified [Station 1.4.0 archives](https://github.com/QuinntyneBrown/tutti-protocol/tree/746083604852f09cbd1cad26faa86bcf8d8589ec/generated/packages) in `backend/feed` and `frontend/vendor`. Update them together. No sibling checkout is needed for `npm test`.

## Configure one node

Use .NET 10, Node 22.22+ or 24 and npm. Run the following checks from the repository root.

```sh
npm --prefix frontend ci
npm run test:station
npm test
```

Use a protected network. Telemetry, replies and command parameters travel in clear text over UDP. Only commands are signed. The bridge filters the peer IP, port and node UUID. Treat received data as untrusted.

Provision two independent random 32-byte secrets encoded as standard Base64. Load them through the process environment from a secret store. Keep them out of files, command arguments, logs and URLs.

- Give Tutti and the station the **same command signing key**. Tutti reads it from the variable named by its operator grant. Baton reads it from `BATON_STATION_KEY`.
- Give the station and its authorized consumer a **separate access token** via `BATON_STATION_TOKEN`. Anyone with this credential can read that node's telemetry and invoke the bridge's grants. Never embed it in the Angular build or reuse a job token.

For example, set these variables on the Tutti process before starting it. The variable `TUTTI_BATON_KEY` holds the shared command signing key.

```text
Tutti__Telemetry__Listen=127.0.0.1:48101
Tutti__Telemetry__Destination=127.0.0.1:48102
Tutti__Telemetry__Operators__baton__KeyVariable=TUTTI_BATON_KEY
Tutti__Telemetry__Operators__baton__Commands__0=ProbeAgents
```

Set the following variables on the bridge in addition to its two secrets. Replace the placeholder with the node's stable `nodeId` from Tutti's owner API (`GET /api/node`). The station's listen address matches Tutti's destination. Its peer matches Tutti's listener.

```text
Station__Node=<node UUID>
Station__Listen=127.0.0.1:48102
Station__Peer=127.0.0.1:48101
Station__Operator=baton
Station__Commands=ProbeAgents
```

Use numeric IP addresses of the same family. `Station__Commands` is a case-sensitive, comma-separated allowlist. An empty list grants no commands. Tutti checks its own grant independently. `Station__PathMtu` defaults to 1500 and should match Tutti. `Station__TimeoutSeconds` defaults to 35. Set it above the node's command timeout and keep both clocks synchronized.

## Start the bridge

Run `dotnet run --project backend/src/Baton.Api`. The default listener is `http://127.0.0.1:5089`. Run `npm --prefix frontend run start:station` in another terminal for the development proxy. The existing static host serves only chat assets. For a deployed consumer, forward same-origin `/station` and `/station/negotiate` over a trusted HTTPS gateway to the loopback listener. Preserve the Authorization header, query string, POST, GET and DELETE methods. Allow long polling. Keep the listener and proxy local.

## Consume from Angular

Inject [StationService](../frontend/src/app/station/station.service.ts) in an Angular injection context. Supply the station token at runtime. Subscribe before connecting to receive the first live batch.

```ts
const station = inject(StationService);
const frames = station.telemetry$.subscribe(frame => handleSample(frame));
const replies = station.responses$.subscribe(reply => handleStatus(reply));

try {
  await station.connect(stationToken);
  // Call only on an explicit operator request.
  const outcome = await station.sendCommand('ProbeAgents', {});
  handleOutcome(outcome);
} finally {
  await station.disconnect();
  frames.unsubscribe();
  replies.unsubscribe();
}
```

`connected()` reports the hub connection. Silence from a node is possible while the hub stays connected. Each [telemetry frame](https://github.com/QuinntyneBrown/tutti-protocol/blob/746083604852f09cbd1cad26faa86bcf8d8589ec/docs/telemetry.md) carries `node`, `apid`, `sequence`, `utcMs` and `body`. APIDs 1–20 contain cyclic samples, including null and stale values. APID 21 carries one failure event. The bridge drains up to 64 frames every 50 ms. If 512 frames are queued, a new one displaces the oldest. The service retains no history.

Use the [command names and parameter objects](https://github.com/QuinntyneBrown/tutti-protocol/blob/746083604852f09cbd1cad26faa86bcf8d8589ec/docs/commands.md#parameters). The Angular adapter supplies a fresh UUID and leaves the generated operator and MAC fields empty. The bridge fills both before encoding APID 100. Only the caller receives correlated APID 22 replies. One command can be pending at a time. `Accepted` reserves the slot. The returned promise resolves with the final status, immediate rejection or local `Unknown` after an interruption. Check command state on APID 20 and verify actual effects before sending another request. Reconnect explicitly after a disconnect. The service never resends a command.

Stop the bridge and remove the proxy to roll back. Remove the Tutti operator grant and telemetry settings if no longer used. Existing chat sessions require no changes.
