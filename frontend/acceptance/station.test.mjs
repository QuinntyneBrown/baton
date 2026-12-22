// Acceptance Test
// Traces to: L2-045, L2-046
// Description: Exercise the real SignalR host and generated client against an independent UDP peer.
import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createSocket } from 'node:dgram';
import { randomBytes, randomUUID, createHmac } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { HubConnectionBuilder, HttpTransportType, LogLevel } from '@microsoft/signalr';
import { MessageClient } from 'tutti-station-messages';

const host = '127.0.0.1';
const node = randomUUID();
const key = randomBytes(32);
const token = randomBytes(32).toString('base64');
const peer = createSocket('udp4');
const datagrams = [];
peer.on('message', (bytes, from) => datagrams.push({ bytes, from }));
let processHost, url, port;

async function bound(socket) {
  socket.bind(0, host);
  await once(socket, 'listening');
  return socket.address().port;
}

before(
  async () => {
    const peerPort = await bound(peer);
    const probe = createSocket('udp4');
    port = await bound(probe);
    probe.close();
    processHost = spawn('dotnet', ['backend/src/Baton.Api/bin/Debug/net10.0/Baton.Api.dll'], {
      env: {
        ...process.env,
        ASPNETCORE_URLS: 'http://127.0.0.1:0',
        Station__Listen: host + ':' + port,
        Station__Peer: host + ':' + peerPort,
        Station__Node: node,
        Station__Operator: 'qa',
        Station__Commands: 'ProbeAgents,CreateFactory,CancelJob',
        Station__TimeoutSeconds: '1',
        BATON_STATION_KEY: key.toString('base64'),
        BATON_STATION_TOKEN: token,
      },
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    for await (const chunk of processHost.stdout.iterator({ destroyOnReturn: false })) {
      const address = String(chunk).match(/Now listening on: (http:\/\/127\.0\.0\.1:\d+)/);
      if (address) {
        url = address[1] + '/station';
        processHost.stdout.resume();
        return;
      }
    }
    assert.fail('Station stopped before listening');
  },
  { timeout: 15000 },
);

after(() => {
  processHost?.kill();
  peer.close();
});

async function connect(t) {
  const connection = new HubConnectionBuilder()
    .withUrl(url, { transport: HttpTransportType.LongPolling, accessTokenFactory: () => token })
    .configureLogging(LogLevel.None)
    .build();
  const client = new MessageClient(connection);
  const frames = [],
    replies = [];
  connection.on('Telemetry', (batch) => frames.push(...batch));
  const off = client.onCommandResponse((reply) => replies.push(reply));
  t.after(async () => {
    off();
    await connection.stop();
  });
  await connection.start();
  return { connection, client, frames, replies };
}

async function until(check) {
  for (let i = 0; i < 200; i++) {
    if (check()) return;
    await delay(10);
  }
  assert.fail('Expected station event did not arrive');
}

// Build independent schema 1 test vectors without the production codec.
function packet(apid, body, source = node) {
  const data = Buffer.from(JSON.stringify(body));
  const header = Buffer.alloc(31);
  header.writeUInt16BE((apid === 100 ? 0x1800 : 0x0800) | apid);
  header.writeUInt16BE(0xffff, 2);
  header.writeUInt16BE(24 + data.length, 4);
  header[6] = 1;
  header.writeBigInt64BE(1700000000000n, 7);
  Buffer.from(source.replaceAll('-', ''), 'hex').copy(header, 15);
  return Buffer.concat([header, data]);
}

test('L2-045.1 denies missing and incorrect station credentials and opens an authorized channel', async (t) => {
  for (const headers of [{}, { Authorization: 'Bearer invalid' }]) {
    const result = await fetch(url + '/negotiate?negotiateVersion=1', { method: 'POST', headers });
    assert.equal(result.status, 401);
  }
  await connect(t);
});

const sample = {
  cycle: 3,
  capturedMs: 1700000000000,
  sampledMs: null,
  ageMs: null,
  stale: true,
  data: null,
};

test('L2-045.2 L2-045.3 receives all groups and a failure after invalid and foreign packets', async (t) => {
  const { frames } = await connect(t);
  const other = createSocket('udp4');
  t.after(() => other.close());
  other.send(packet(1, sample), port, host);
  for (const bad of [
    Buffer.of(1),
    packet(1, sample, randomUUID()),
    packet(100, {}),
    packet(2, {}),
    packet(21, {}),
    packet(2, { ...sample, sampledMs: 1, ageMs: 2, data: { nested: '\ud800' } }),
    packet(1, { ...sample, data: { x: 'x'.repeat(1500) } }),
  ])
    peer.send(bad, port, host);
  const failure = {
    eventId: randomUUID(),
    nodeId: node,
    eventType: 'JobFailed',
    reason: 'Stopped',
  };
  for (let id = 1; id <= 20; id++) peer.send(packet(id, sample), port, host);
  peer.send(packet(21, failure), port, host);
  await until(() => frames.some((f) => f.apid === 21));
  assert.equal(frames.length, 21);
  for (let apid = 1; apid <= 21; apid++) {
    assert.deepEqual(
      frames.find((f) => f.apid === apid),
      {
        apid,
        node,
        sequence: 16383,
        utcMs: 1700000000000,
        body: apid === 21 ? failure : sample,
      },
    );
  }
});

function intent(command = 'ProbeAgents', parameters = {}) {
  return { operator: '', mac: '', id: randomUUID(), command, parameters };
}

function reply(request, status, source = node) {
  peer.send(packet(22, { id: request.id, status }, source), port, host);
}

test('L2-046.1 L2-046.3 signs exact parameters and sends admission and completion only to the caller', async (t) => {
  const { client, replies } = await connect(t);
  const observer = await connect(t);
  const start = datagrams.length;
  const request = intent('CreateFactory', { name: 'Print "A" & café' });
  const sent = client.sendCommand(request);
  sent.catch(() => {});
  await until(() => datagrams.length > start);
  const { bytes, from } = datagrams[start];
  assert.equal(from.port, port);
  assert.equal(bytes.readUInt16BE(0), 0x1864);
  assert.equal(bytes.readUInt16BE(2), 0xc000);
  assert.equal(bytes.readUInt16BE(4), bytes.length - 7);
  assert.equal(bytes[6], 1);
  const utcMs = Number(bytes.readBigInt64BE(7));
  assert.ok(Math.abs(Date.now() - utcMs) < 30000);
  assert.equal(bytes.subarray(15, 31).toString('hex'), node.replaceAll('-', ''));
  const raw = bytes.toString('utf8', 31);
  const params = JSON.stringify(request.parameters);
  assert.ok(raw.includes('"parameters":' + params));
  const signed = [
    'tutti-command-v1',
    node,
    0,
    utcMs,
    'qa',
    request.id,
    request.command,
    params,
  ].join('\n');
  assert.deepEqual(JSON.parse(raw), {
    ...request,
    operator: 'qa',
    mac: createHmac('sha256', key).update(signed).digest('base64'),
  });
  const second = intent();
  await observer.client.sendCommand(second);
  assert.deepEqual(observer.replies, [{ id: second.id, status: 'Busy' }]);
  reply(intent(), 'Completed');
  reply(request, 'Completed', randomUUID());
  reply(request, 'NotAStatus');
  reply(request, 'Accepted');
  reply(request, 'Accepted');
  await until(() => replies.length > 0);
  assert.deepEqual(replies, [{ id: request.id, status: 'Accepted' }]);
  reply(request, 'Completed');
  await sent;
  reply(request, 'Failed');
  await delay(60);
  assert.deepEqual(
    replies.map((r) => r.status),
    ['Accepted', 'Completed'],
  );
  assert.equal(observer.replies.length, 1);
  assert.equal(datagrams.length, start + 1);
});

test('L2-046.2 denies ungranted commands, forged credentials, bad arguments and oversized packets before UDP', async (t) => {
  const { client, replies } = await connect(t);
  const start = datagrams.length;
  for (const [request, status] of [
    [intent('StopNode'), 'Forbidden'],
    [{ ...intent(), operator: 'root', mac: 'fake' }, 'Invalid'],
    [intent('CancelJob', { jobId: 'invalid' }), 'Invalid'],
    [intent('ProbeAgents', { extra: true }), 'Invalid'],
    [intent('CreateFactory', { name: 'x'.repeat(1600) }), 'Invalid'],
  ]) {
    await client.sendCommand(request);
    assert.deepEqual(replies.at(-1), { id: request.id, status });
  }
  assert.equal(datagrams.length, start);
});

test('L2-046.3 L2-046.4 a lost reply expires without retry and releases the slot for a rejection', async (t) => {
  const { client, replies } = await connect(t);
  const start = datagrams.length;
  const lost = intent();
  await client.sendCommand(lost);
  assert.deepEqual(replies, [{ id: lost.id, status: 'Unknown' }]);
  assert.equal(datagrams.length, start + 1);
  const next = intent();
  const sent = client.sendCommand(next);
  sent.catch(() => {});
  await until(() => datagrams.length === start + 2);
  const sequence = (i) => datagrams[i].bytes.readUInt16BE(2) & 0x3fff;
  assert.equal(sequence(start + 1), (sequence(start) + 1) % 16384);
  reply(lost, 'Completed');
  reply(next, 'Forbidden');
  await sent;
  assert.deepEqual(
    replies.map((r) => r.status),
    ['Unknown', 'Forbidden'],
  );
});

test('L2-046.4 disconnecting with a pending invocation releases the slot without replay', async (t) => {
  const first = await connect(t);
  const next = await connect(t);
  const start = datagrams.length;
  const pending = first.client.sendCommand(intent()).catch(() => {});
  await until(() => datagrams.length > start);
  await first.connection.stop();
  await pending;
  const request = intent();
  const sent = next.client.sendCommand(request);
  sent.catch(() => {});
  await until(() => datagrams.length === start + 2 || next.replies.length > 0);
  assert.equal(datagrams.length, start + 2);
  reply(request, 'Completed');
  await sent;
  assert.deepEqual(next.replies, [{ id: request.id, status: 'Completed' }]);
});
