import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { STATION_FACTORY } from './station-factory';
import type { StationConnection } from './station-connection';
import type { TelemetryFrame } from './telemetry-frame';
import type { CommandReply } from './command-reply';

@Injectable({
  providedIn: 'root',
})
export class StationService {
  private readonly create = inject(STATION_FACTORY);
  private connection?: StationConnection;
  private activeId?: string;
  private readonly online = signal(false);
  readonly connected = this.online.asReadonly();
  private readonly frames = new Subject<TelemetryFrame>();
  private readonly responses = new Subject<CommandReply>();
  readonly telemetry$ = this.frames.asObservable();
  readonly responses$ = this.responses.asObservable();

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      void this.disconnect();
      this.frames.complete();
      this.responses.complete();
    });
  }

  async connect(token: string) {
    if (this.connection) throw new Error('Station already open');
    if (!/^[A-Za-z0-9+/]{43}=$/.test(token)) throw new Error('Invalid station credential');
    const connection = this.create(token);
    this.connection = connection;
    try {
      await connection.start(
        (frame) => {
          if (this.connection === connection) this.frames.next(frame);
        },
        () => this.release(connection),
      );
      if (this.connection === connection) this.online.set(true);
    } catch (error) {
      this.release(connection);
      await connection.stop();
      throw error;
    }
  }

  private release(connection: StationConnection) {
    if (this.connection !== connection) return;
    this.connection = undefined;
    this.online.set(false);
    const id = this.activeId;
    this.activeId = undefined;
    if (id) this.responses.next({ id, status: 'Unknown' });
  }

  async disconnect() {
    const connection = this.connection;
    if (!connection) return;
    this.release(connection);
    await connection.stop();
  }

  async sendCommand(
    command: string,
    parameters: Record<string, unknown> = {},
  ): Promise<CommandReply> {
    const connection = this.connection;
    if (!connection || !this.online()) throw new Error('Station disconnected');
    if (this.activeId) throw new Error('Station busy');
    const id = crypto.randomUUID();
    this.activeId = id;
    let admitted = false;
    let outcome: CommandReply | undefined;
    try {
      await connection.send(id, command, parameters, (reply) => {
        if (this.connection !== connection || reply.id !== id || outcome) return;
        if (reply.status === 'Accepted') {
          if (admitted) return;
          admitted = true;
        } else {
          outcome = reply;
          this.activeId = undefined;
        }
        this.responses.next(reply);
      });
    } catch {
      // A lost invocation does not imply that Tutti rejected the command.
    } finally {
      if (this.activeId === id) this.activeId = undefined;
    }
    if (outcome) return outcome;
    const unknown = { id, status: 'Unknown' };
    if (this.connection === connection) this.responses.next(unknown);
    return unknown;
  }
}
