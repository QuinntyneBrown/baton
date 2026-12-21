import { Cancel } from '../cancel/cancel';
import { frames } from './events';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { guid, Jobs, active } from '../jobs';

export interface Job {
  jobId: string;
  client?: { id: string };
  status: string;
  waiting?: { message: string };
  reason?: string;
  nodeName?: string;
  attempt?: number;
  attemptCount?: number;
  startedAt?: string;
  completedAt?: string;
  cancelRequested?: boolean;
  cancelledBy?: { name: string };
  result?: { branch?: string; summary?: string; output?: unknown; outputErrors?: unknown[] };
  draft: {
    output?: { format: string; schema?: { type?: string } };
    title: string;
    prompt: string;
    kind: string;
    priority: string;
    maxAttempts?: number;
    dedupKey?: string;

    timeLimitSeconds?: number;
    requiredCapabilities?: string[];
    dependsOn?: string[];
    pushBranch?: boolean;
    repository?: { url: string; ref?: string };
  };
}

@Component({
  selector: 'app-thread',
  imports: [Cancel],
  templateUrl: './thread.html',
  styleUrl: './thread.scss',
})
export class Thread {
  readonly id = input.required<string>();
  protected readonly jobs = inject(Jobs);
  protected readonly job = signal<Job | null>(null);
  readonly after = computed(() => {
    const job = this.job();
    return job && active(job) ? job.jobId.toLowerCase() : '';
  });
  protected readonly prerequisites = computed(() => {
    const ids = this.job()?.draft.dependsOn ?? [];
    return ids.map((id) =>
      this.jobs.rows().find((row) => row.jobId.toLowerCase() === id.toLowerCase()),
    );
  });
  protected readonly unmet = computed(
    () =>
      this.job()?.reason?.startsWith('dependency-failed:') ||
      this.prerequisites().some((row) => row && ['Failed', 'Cancelled'].includes(row.status)),
  );
  protected readonly state = signal<'loading' | 'unavailable' | 'error' | 'ready'>('loading');
  protected readonly copyStatus = signal('');
  protected readonly retry = signal(0);
  private stream?: AbortController;
  protected finishCancellation(job: Job) {
    if (job.jobId !== this.job()?.jobId || !this.after()) return;
    this.stream?.abort();
    this.job.set(job);
    this.jobs.observe(job);
    this.disconnected.set(false);
    void this.jobs.refresh(true);
  }
  constructor() {
    effect((onCleanup) => {
      const job = this.job();
      if (!job || job.status !== 'Running') return;
      this.now.set(Date.now());
      const timer = setInterval(() => this.now.set(Date.now()), 1000);
      onCleanup(() => clearInterval(timer));
    });
    effect((onCleanup) => {
      const id = this.id();
      this.retry();
      this.job.set(null);
      this.replaceLog([]);
      this.unreadable.set(false);
      this.disconnected.set(false);
      this.copyStatus.set('');
      if (!guid.test(id)) {
        this.state.set('unavailable');
        return;
      }
      this.state.set('loading');
      const controller = new AbortController();
      onCleanup(() => controller.abort());
      void this.load(id, controller.signal);
    });
  }
  private async load(id: string, signal: AbortSignal) {
    try {
      const response = await this.jobs.request('/' + id, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
      });
      if (signal.aborted) return;
      if ([403, 404].includes(response.status)) {
        this.state.set('unavailable');
        return;
      }
      if (!response.ok) throw Error();
      const job: Job = await response.json();
      if (signal.aborted) return;
      if (job?.jobId?.toLowerCase() !== id.toLowerCase() || !this.jobs.owns(job)) {
        this.state.set('unavailable');
        return;
      }
      if (
        typeof job.draft?.prompt !== 'string' ||
        typeof job.draft.title !== 'string' ||
        typeof job.status !== 'string'
      )
        throw Error();
      if (this.jobs.accepted?.jobId === id) this.jobs.accepted = undefined;
      this.jobs.observe(job);
      this.job.set(job);
      this.state.set('ready');
      if (active(job)) {
        this.stream = new AbortController();
        void this.follow(id, AbortSignal.any([signal, this.stream.signal]));
      } else void this.ledger(id, signal);
    } catch {
      if (!signal.aborted) this.state.set('error');
    }
  }

  protected reuse(job: Job) {
    this.jobs.draft.restore(job.draft);
    this.jobs.editDraft?.();
  }
  protected attempt(item: Job) {
    return (
      item.attempt ?? Math.max(1, (item.attemptCount ?? 0) + (item.status === 'Failed' ? 0 : 1))
    );
  }
  private async ledger(id: string, signal: AbortSignal) {
    try {
      const response = await this.jobs.request('/' + id + '/events', {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
      });
      if (!response.ok) return;
      const data = await response.json();
      if (signal.aborted || !Array.isArray(data)) return;
      this.replaceLog(
        data
          .filter(
            (entry) =>
              entry?.jobId === id &&
              typeof entry.type === 'string' &&
              Number.isFinite(Date.parse(entry.at)),
          )
          .map((entry) => ({
            text: [entry.type, entry.node, entry.reason]
              .filter((value) => typeof value === 'string')
              .join(' · '),
            time: new Date(entry.at).toLocaleTimeString(),
          })),
      );
    } catch {
      /* Keep the final result available even without ledger history. */
    }
  }
  protected readonly structured = computed(() => {
    const job = this.job();
    const spec = job?.draft.output;
    if (spec?.format?.toLowerCase() !== 'json') return null;
    const value = job?.result?.output;
    const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
    const required = spec.schema?.type;
    const matches =
      !required ||
      required === type ||
      (Array.isArray(required) && required.includes(type)) ||
      (required === 'integer' && Number.isInteger(value));
    return {
      valid: value !== undefined && !!spec.schema && matches && !job?.result?.outputErrors?.length,
      data: JSON.stringify(value, null, 2),
    };
  });
  protected readonly text = computed(() => {
    const value = this.job()?.result?.output;
    return typeof value === 'string' ? value : null;
  });
  protected finish(value: string) {
    return new Date(value).toLocaleString();
  }

  protected async copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      this.copyStatus.set('Copied');
    } catch {
      this.copyStatus.set('Select the text and copy it manually.');
    }
  }
  private entries: { text: string; time: string }[] = [];
  protected readonly total = signal(0);
  protected readonly offset = signal(0);
  protected readonly pageSize = 250;
  protected readonly latest = computed(() =>
    Math.max(0, Math.floor((this.total() - 1) / this.pageSize) * this.pageSize),
  );
  protected readonly visible = computed(() => {
    const from = this.offset();
    return this.entries.slice(from, Math.min(this.total(), from + this.pageSize));
  });
  private replaceLog(entries: typeof this.entries) {
    this.entries = entries;
    this.offset.set(0);
    this.total.set(entries.length);
  }
  protected showEvents(from: number, list: HTMLOListElement) {
    this.offset.set(Math.max(0, Math.min(this.latest(), from)));
    list.scrollTop = 0;
  }
  protected readonly unreadable = signal(false);
  protected readonly disconnected = signal(false);
  private readonly now = signal(Date.now());
  protected readonly clock = computed(() => {
    const job = this.job();
    if (!job?.startedAt || ['Queued', 'Blocked'].includes(job.status)) return;
    const start = Date.parse(job.startedAt);
    const end = job.completedAt ? Date.parse(job.completedAt) : this.now();
    if (!Number.isFinite(end - start)) return;
    const elapsed = Math.max(0, Math.floor((end - start) / 1000));
    const limit = job.draft.timeLimitSeconds;
    const format = (seconds: number) =>
      Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    return {
      label: format(elapsed) + (limit ? ' of ' + format(limit) : ''),
      percent: limit ? Math.min(100, Math.round((100 * elapsed) / limit)) : null,
    };
  });

  private async follow(id: string, signal: AbortSignal) {
    const seen = new Set<string>();
    let cursor = '';
    let reset = false;
    let failures = 0;
    while (!signal.aborted) {
      const connection = new AbortController();
      const interrupt = () => connection.abort();
      window.addEventListener('offline', interrupt, { once: true });
      try {
        const response = await this.jobs.request(
          '/' + id + '/events',
          {
            signal: AbortSignal.any([signal, connection.signal]),
            headers: {
              Accept: 'text/event-stream',
              ...(cursor ? { 'Last-Event-ID': cursor } : {}),
            },
          },
          failures,
        );
        if (
          !response.ok ||
          !response.body ||
          !response.headers.get('content-type')?.startsWith('text/event-stream')
        )
          throw Error();
        for await (const frame of frames(response.body)) {
          if (signal.aborted) return;
          if (frame.type === 'end') break;
          if (frame.type === 'reset') {
            reset = true;
            cursor = '';
            seen.clear();
            continue;
          }
          if (frame.id && seen.has(frame.id)) continue;
          let event;
          try {
            event = JSON.parse(frame.data);
          } catch {
            this.unreadable.set(true);
            continue;
          }
          let text: string;
          let time = new Date();
          let terminal = false;
          if (
            frame.type === 'output' &&
            typeof event?.line === 'string' &&
            Number.isFinite(Date.parse(event.at))
          ) {
            text = event.line;
            time = new Date(event.at);
          } else if (
            frame.type === 'status' &&
            event?.jobId?.toLowerCase() === id.toLowerCase() &&
            ['Running', 'Blocked', 'Queued', 'Succeeded', 'Failed', 'Cancelled'].includes(
              event.status,
            )
          ) {
            text = event.status;
            const previous = this.job()!;
            terminal = !active(event);
            const next = {
              ...previous,
              status: text,
              waiting: event.waiting,
              reason: event.reason,
              startedAt:
                text === 'Running' &&
                (previous.status !== 'Running' ||
                  (previous.attempt !== undefined && previous.attempt !== event.attempt))
                  ? time.toISOString()
                  : previous.startedAt,
              nodeName: event.computer ?? previous.nodeName,
              attempt: event.attempt ?? previous.attempt,
              completedAt: terminal ? (previous.completedAt ?? time.toISOString()) : undefined,
            };
            if (event.result) next.result = event.result;
            this.jobs.observe(next);
            this.job.set(next);
            if (previous.status !== text || previous.attempt !== next.attempt) {
              void this.jobs.refresh(true);
              await this.sync(id, signal, next);
              if (signal.aborted) return;
            }
          } else {
            this.unreadable.set(true);
            continue;
          }
          if (reset) {
            this.replaceLog([]);
            reset = false;
          }
          this.disconnected.set(false);
          failures = 0;
          if (frame.id) {
            seen.add(frame.id);
            cursor = frame.id;
          }
          this.entries.push({ text, time: time.toLocaleTimeString() });
          this.total.set(this.entries.length);
          if (terminal) return;
        }
      } catch {
        if (signal.aborted) return;
      } finally {
        window.removeEventListener('offline', interrupt);
      }
      if (signal.aborted) return;
      this.disconnected.set(true);
      const delay = [1000, 2000, 5000, 10000][Math.min(failures++, 3)];
      await new Promise<void>((resolve) => {
        const done = () => {
          signal.removeEventListener('abort', done);
          clearTimeout(timer);
          resolve();
        };
        const timer = setTimeout(done, delay);
        signal.addEventListener('abort', done, { once: true });
      });
    }
  }

  private async sync(id: string, signal: AbortSignal, current: Job) {
    try {
      const response = await this.jobs.request('/' + id, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]),
      });
      if (!response.ok) return;
      const latest: Job = await response.json();
      if (
        !signal.aborted &&
        latest.jobId === current.jobId &&
        latest.status === current.status &&
        this.jobs.owns(latest)
      ) {
        this.job.set({
          ...current,
          startedAt: latest.startedAt ?? current.startedAt,
          completedAt: latest.completedAt ?? current.completedAt,
          nodeName: latest.nodeName ?? current.nodeName,
          result: latest.result ?? current.result,
          reason: latest.reason ?? current.reason,
          cancelledBy: latest.cancelledBy ?? current.cancelledBy,
        });
      }
    } catch {
      /* The stream still owns the last verified state. */
    }
  }
}
