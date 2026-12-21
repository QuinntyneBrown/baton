import { measured, record, clearOperations } from './diagnostics';
import { Device } from './device';
import { Draft } from './draft';
import { Injectable, computed, inject, signal } from '@angular/core';
import { SessionStore } from './session-store';

export const guid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export interface Summary {
  jobId: string;
  title: string;
  kind: string;
  status: string;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  node?: string;
  dependsOn?: string[];
  attemptCount?: number;
  reason?: string;
  waiting?: { message: string };
  client?: { id: string };
}
export function active(job: { status: string }) {
  return ['running', 'queued', 'blocked'].includes(job.status.toLowerCase());
}

export function relative(job: Summary, now = Date.now()) {
  const delta = Math.max(0, now - Date.parse(job.completedAt || job.startedAt || job.createdAt));
  if (delta < 60000) return 'Now';
  if (delta < 3600000) return Math.floor(delta / 60000) + 'm';
  if (delta < 86400000) return Math.floor(delta / 3600000) + 'h';
  return Math.floor(delta / 86400000) + 'd';
}

@Injectable({ providedIn: 'root' })
export class Jobs {
  readonly device = inject(Device);
  readonly alerts = signal<Summary[]>([]);
  private handled = new Set<string>();
  private notify(id: string, status: string) {
    const session = this.session;
    this.device.send(id, status, async () => {
      const saved = await this.store.read().catch(() => null);
      if (
        session &&
        session === this.session &&
        saved?.generation === session.generation &&
        saved.pair?.id === session.id
      ) {
        window.focus();
        this.openJob?.(id);
      }
    });
  }
  private transitions(index: Map<string, Summary>) {
    const previous = new Map(this.rows().map((row) => [row.jobId.toLowerCase(), row]));
    for (const [id, row] of index) {
      const old = previous.get(id);
      if (
        !old ||
        (old.status === row.status &&
          old.waiting?.message === row.waiting?.message &&
          old.attemptCount === row.attemptCount)
      )
        continue;
      const key = JSON.stringify([id, row.status, row.attemptCount, row.waiting?.message]);
      if (this.handled.has(key)) continue;
      this.handled.add(key);
      this.notify(id, row.status);
      if (document.hidden || location.pathname.toLowerCase() === '/jobs/' + id) continue;
      if (
        ['Running', 'Succeeded', 'Failed'].includes(row.status) ||
        (row.status === 'Queued' && row.waiting?.message)
      )
        this.alerts.update((rows) => [...rows, row]);
    }
  }
  readonly offline = signal(false);
  readonly restored = signal<number | null>(null);
  private dismiss?: number;
  check?: () => void;
  editDraft?: () => void;
  openJob?: (id: string) => void;
  private outageStart = 0;
  outage() {
    if (!this.offline()) this.outageStart = performance.now();
    this.offline.set(true);
  }
  async reconcile() {
    const session = this.session;
    const before = new Map(this.rows().map((row) => [row.jobId, row]));
    const ok = await this.refresh(true);
    if (!session || this.session !== session) return;
    this.offline.set(false);
    if (!ok) return;
    const changes = this.rows().filter((row) => {
      const old = before.get(row.jobId);
      return (
        !old ||
        old.status !== row.status ||
        old.attemptCount !== row.attemptCount ||
        old.waiting?.message !== row.waiting?.message
      );
    });
    clearTimeout(this.dismiss);
    record('recovery', this.outageStart, 'ok', 0, undefined, changes.length);
    this.restored.set(changes.length);
    this.dismiss = window.setTimeout(() => this.restored.set(null), 5000);
  }
  private timer?: number;
  private busy = false;
  private readonly terminal = new Map<string, string>();
  draft = new Draft();
  readonly reused = signal<string | null>(null);
  accepted?: { jobId: string; status: string };
  private readonly store = inject(SessionStore);
  private session?: { generation: number; id: string; cancel: AbortController; reject: () => void };
  readonly rows = signal<Summary[]>([]);
  readonly state = signal<'idle' | 'loading' | 'ready' | 'error'>('idle');
  readonly counts = computed(() => {
    const rows = this.rows();
    const byStatus = (name: string) =>
      rows.filter((row) => row.status.toLowerCase() === name).length;
    return [
      rows.length,
      rows.filter(active).length,
      byStatus('succeeded'),
      byStatus('failed'),
      byStatus('cancelled'),
    ];
  });

  bind(generation: number, id: string, reject: () => void) {
    if (this.session?.generation === generation && this.session.id === id) return;
    this.clear();
    this.timer = window.setInterval(
      () => (this.offline() ? this.check?.() : void this.refresh(true)),
      15000,
    );
    this.session = { generation, id, cancel: new AbortController(), reject };
  }
  clear() {
    if (this.session) clearOperations();
    this.draft.stopVoice?.();
    clearInterval(this.timer);
    clearTimeout(this.dismiss);
    this.offline.set(false);
    this.restored.set(null);
    this.busy = false;
    this.device.clear();
    this.terminal.clear();
    this.alerts.set([]);
    this.handled.clear();
    this.session?.cancel.abort();
    this.session = undefined;
    this.draft = new Draft();
    this.accepted = undefined;
    this.reused.set(null);
    this.rows.set([]);
    this.state.set('idle');
  }

  owns(job: { client?: { id: string } }) {
    return !!this.session && (!job.client || job.client.id === this.session.id);
  }
  async request(suffix: string, init: RequestInit = {}, retries = 0) {
    const session = this.session;
    const { generation, pair } = await this.store.read();
    if (
      !session ||
      session !== this.session ||
      !pair ||
      generation !== session.generation ||
      pair.id !== session.id
    )
      throw Error('Session changed');
    const headers = new Headers(init.headers);
    headers.set('Authorization', 'Bearer ' + pair.token);
    const operation = suffix.endsWith('/cancel')
      ? 'cancel'
      : suffix.endsWith('/events')
        ? 'stream'
        : init.method === 'POST'
          ? 'submit'
          : suffix.startsWith('?')
            ? 'history'
            : 'detail';
    const response = await measured(
      operation,
      pair.origin + '/api/jobs' + suffix,
      {
        ...init,
        headers,
        cache: 'no-store',
        credentials: 'omit',
        redirect: 'error',
        signal: AbortSignal.any([session.cancel.signal, init.signal ?? AbortSignal.timeout(15000)]),
      },
      retries,
    );
    if (session !== this.session) throw Error('Session changed');
    if (response.status === 401) {
      session.reject();
      throw Error('Sign in again');
    }
    return response;
  }

  observe(job: { jobId: string; status: string }) {
    if (active(job)) return;
    const key = job.jobId.toLowerCase();
    if (
      !this.terminal.has(key) &&
      this.rows().some((row) => row.jobId.toLowerCase() === key && active(row))
    )
      this.notify(key, job.status);
    this.terminal.set(key, job.status);
    this.rows.update((rows) =>
      rows.map((row) => (row.jobId.toLowerCase() === key ? { ...row, status: job.status } : row)),
    );
  }
  async refresh(background = false) {
    const session = this.session;
    if (!session || this.busy) return false;
    this.busy = true;
    if (!background) this.state.set('loading');
    try {
      const index = new Map<string, Summary>();
      const cursors = new Set<string>();
      let cursor = '';
      do {
        const query = new URLSearchParams({ limit: '200' });
        if (cursor) query.set('cursor', cursor);
        const response = await this.request('?' + query);
        if (!response.ok) throw Error('History unavailable');
        const page = await response.json();
        if (session !== this.session) return false;
        if (!Array.isArray(page?.items)) throw Error('Invalid history');
        for (const row of page.items) {
          if (
            !guid.test(row?.jobId) ||
            typeof row.status !== 'string' ||
            typeof row.title !== 'string' ||
            !Number.isFinite(Date.parse(row.createdAt))
          )
            throw Error('Invalid row');
          if (!this.owns(row)) continue;
          index.set(row.jobId.toLowerCase(), row);
        }
        cursor = page.nextCursor ?? '';
        if (typeof cursor !== 'string' || cursors.has(cursor)) throw Error('Invalid cursor');
        cursors.add(cursor);
      } while (cursor);
      for (const [key, row] of index) {
        const status = this.terminal.get(key);
        if (status && active(row)) index.set(key, { ...row, status });
        else if (!active(row)) this.terminal.set(key, row.status);
      }
      this.transitions(index);
      this.rows.set(
        [...index.values()].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
      );
      this.state.set('ready');
      return true;
    } catch {
      if (session === this.session) {
        if (!background) this.state.set('error');
        if (!this.offline()) this.check?.();
      }
      return false;
    } finally {
      if (session === this.session) this.busy = false;
    }
  }
}
