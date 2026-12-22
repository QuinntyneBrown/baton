// Acceptance Test
// Traces to: L2-045, L2-046
// Description: Drive the Angular service through the generated client with a controlled hub connection.
import { TestBed } from '@angular/core/testing';
import { HubConnection, HubConnectionBuilder, HttpTransportType } from '@microsoft/signalr';
import { afterEach, expect, it, vi } from 'vitest';
import { StationService } from './station.service';

const token = btoa('x'.repeat(32));

function setup() {
  const handlers = new Map<string, (data: unknown) => void>();
  let closed = () => {};
  const invoke = vi.fn().mockResolvedValue(undefined);
  const stop = vi.fn(async () => closed());
  const start = vi.fn().mockResolvedValue(undefined);
  const hub = {
    start,
    stop,
    invoke,
    on: (name: string, fn: (data: unknown) => void) => handlers.set(name, fn),
    off: (name: string) => handlers.delete(name),
    onclose: (fn: () => void) => (closed = fn),
  };
  const url = vi.spyOn(HubConnectionBuilder.prototype, 'withUrl');
  vi.spyOn(HubConnectionBuilder.prototype, 'build').mockReturnValue(
    hub as unknown as HubConnection,
  );
  return { service: TestBed.inject(StationService), handlers, url, invoke, start, stop };
}

afterEach(() => vi.restoreAllMocks());

it('L2-045.1 releases the connection after failed station authentication', async () => {
  const { service, start, handlers } = setup();
  start.mockRejectedValueOnce(new Error('Unauthorized'));
  await expect(service.connect(token)).rejects.toThrow('Unauthorized');
  expect(service.connected()).toBe(false);
  expect(handlers.size).toBe(0);
  await service.connect(token);
  expect(service.connected()).toBe(true);
  await service.disconnect();
});

it('L2-046.4 emits one unknown outcome on disconnect before accepting another command', async () => {
  const { service, invoke, handlers } = setup();
  const received: string[] = [];
  service.responses$.subscribe((reply) => received.push(reply.status));
  await service.connect(token);
  let interrupt!: () => void;
  invoke.mockImplementationOnce((_, request) => {
    handlers.get('CommandResponse')!({ id: request.id, status: 'Accepted' });
    return new Promise<void>((_, reject) => {
      interrupt = () => reject(new Error('disconnected'));
    });
  });
  const pending = service.sendCommand('StartNode');
  await expect(service.sendCommand('ProbeAgents')).rejects.toThrow('busy');
  await service.disconnect();
  interrupt();
  expect((await pending).status).toBe('Unknown');
  expect(received).toEqual(['Accepted', 'Unknown']);
  expect(invoke).toHaveBeenCalledOnce();
});

it('L2-045.1 L2-045.2 stays idle until explicitly connected and drops old subscriptions', async () => {
  const { service, handlers, url, start, stop } = setup();
  expect(start).not.toHaveBeenCalled();
  await expect(service.connect('tutti_' + 'x'.repeat(43))).rejects.toThrow();
  expect(url).not.toHaveBeenCalled();
  await service.connect(token);
  expect(service.connected()).toBe(true);
  expect(url).toHaveBeenCalledWith(
    '/station',
    expect.objectContaining({ transport: HttpTransportType.LongPolling }),
  );
  const receive = vi.fn();
  service.telemetry$.subscribe(receive);
  const event = handlers.get('Telemetry')!;
  const frame = {
    node: crypto.randomUUID(),
    apid: 4,
    sequence: 0,
    utcMs: 100,
    body: { stale: true, data: null },
  };
  event([frame]);
  expect(receive).toHaveBeenCalledWith(frame);
  await service.disconnect();
  expect(service.connected()).toBe(false);
  expect(handlers.size).toBe(0);
  expect(stop).toHaveBeenCalledOnce();
  event([frame]);
  expect(receive).toHaveBeenCalledOnce();
});

it('L2-046.1 L2-046.3 matches only the current UUID and distinguishes admission from completion', async () => {
  const { service, invoke, handlers } = setup();
  await service.connect(token);
  const received: string[] = [];
  service.responses$.subscribe((reply) => received.push(reply.status));
  invoke.mockImplementation(async (_, request) => {
    const reply = handlers.get('CommandResponse')!;
    reply({ id: request.id, status: 'Invalid', unexpected: true });
    reply({ id: crypto.randomUUID(), status: 'Failed' });
    for (const status of ['Accepted', 'Accepted', 'Completed', 'Failed'])
      reply({ id: request.id, status });
  });
  const done = await service.sendCommand('ProbeAgents');
  expect(invoke).toHaveBeenCalledWith('Command', {
    operator: '',
    mac: '',
    command: 'ProbeAgents',
    parameters: {},
    id: done.id,
  });
  expect(done.status).toBe('Completed');
  expect(received).toEqual(['Accepted', 'Completed']);
  const next = await service.sendCommand('ProbeAgents');
  expect(next.id).not.toBe(done.id);
  await service.disconnect();
});

it('L2-046.4 reports unknown delivery on interruption without resending on a new connection', async () => {
  const { service, invoke, stop } = setup();
  await service.connect(token);
  invoke.mockRejectedValueOnce(new Error('Connection lost'));
  const result = await service.sendCommand('ProbeAgents');
  expect(result.status).toBe('Unknown');
  await stop();
  expect(service.connected()).toBe(false);
  await expect(service.sendCommand('ProbeAgents')).rejects.toThrow();
  await service.connect(token);
  expect(invoke).toHaveBeenCalledOnce();
  TestBed.resetTestingModule();
  expect(stop).toHaveBeenCalledTimes(2);
});
