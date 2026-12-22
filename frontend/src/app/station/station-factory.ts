import { InjectionToken } from '@angular/core';
import { SignalRStation } from './signalr-station';
import type { StationConnection } from './station-connection';

export const STATION_FACTORY = new InjectionToken<(token: string) => StationConnection>(
  'Station connection factory',
  { providedIn: 'root', factory: () => (token) => new SignalRStation(token) },
);
