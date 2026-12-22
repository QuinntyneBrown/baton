export interface TelemetryFrame {
  readonly node: string;
  readonly apid: number;
  readonly sequence: number;
  readonly utcMs: number;
  readonly body: Record<string, unknown>;
}
