import type { CommandReply } from './command-reply';
import type { TelemetryFrame } from './telemetry-frame';

export interface StationConnection {
  start(receive: (frame: TelemetryFrame) => void, closed: () => void): Promise<void>;
  send(
    id: string,
    command: string,
    parameters: Record<string, unknown>,
    receive: (reply: CommandReply) => void,
  ): Promise<void>;
  stop(): Promise<void>;
}
