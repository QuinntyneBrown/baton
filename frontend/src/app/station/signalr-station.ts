import {
  HubConnection,
  HubConnectionBuilder,
  HttpTransportType,
  LogLevel,
} from '@microsoft/signalr';
import { MessageClient } from 'tutti-station-messages';
import type { CommandReply } from './command-reply';
import type { StationConnection } from './station-connection';
import type { TelemetryFrame } from './telemetry-frame';

export class SignalRStation implements StationConnection {
  private readonly hub: HubConnection;
  private readonly messages: MessageClient;

  constructor(token: string) {
    this.hub = new HubConnectionBuilder()
      .withUrl('/station', {
        transport: HttpTransportType.LongPolling,
        accessTokenFactory: () => token,
        withCredentials: false,
      })
      .configureLogging(LogLevel.None)
      .build();
    this.messages = new MessageClient(this.hub);
  }

  async start(receive: (frame: TelemetryFrame) => void, closed: () => void) {
    this.hub.on('Telemetry', (batch: TelemetryFrame[]) => {
      for (const frame of batch) receive(frame);
    });
    this.hub.onclose(() => {
      this.hub.off('Telemetry');
      closed();
    });
    await this.hub.start();
  }

  async send(
    id: string,
    command: string,
    parameters: Record<string, unknown>,
    receive: (reply: CommandReply) => void,
  ) {
    const off = this.messages.onCommandResponse(receive);
    try {
      // Only the station can populate operator and MAC on the UDP command.
      await this.messages.sendCommand({ id, command, parameters, operator: '', mac: '' });
    } finally {
      off();
    }
  }

  stop() {
    this.hub.off('Telemetry');
    return this.hub.stop();
  }
}
