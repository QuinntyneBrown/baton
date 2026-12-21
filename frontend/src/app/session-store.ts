import { Injectable } from '@angular/core';
import { openDB } from 'idb';

export interface Pair {
  origin: string;
  token: string;
  id: string;
}

interface Snapshot {
  generation: number;
  pair?: Pair;
}

@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly db = openDB('baton', 1, {
    upgrade(db) {
      db.createObjectStore('session');
    },
  });

  async read(): Promise<Snapshot> {
    return (await (await this.db).get('session', 'current')) ?? { generation: 0 };
  }

  async replace(expected: number, pair?: Pair) {
    const tx = (await this.db).transaction('session', 'readwrite');
    const current: Snapshot | undefined = await tx.store.get('current');
    if ((current?.generation ?? 0) !== expected) return false;
    await tx.store.put({ generation: expected + 1, pair }, 'current');
    await tx.done;
    return true;
  }
}
