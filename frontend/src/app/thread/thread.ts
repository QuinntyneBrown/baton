import { Component, effect, inject, input, signal } from '@angular/core';
import { guid, Jobs } from '../jobs';

export interface Job {
  jobId: string;
  client?: { id: string };
  status: string;
  draft: {
    title: string;
    prompt: string;
    kind: string;
    priority: string;
    timeLimitSeconds?: number;
    requiredCapabilities?: string[];
    repository?: { url: string; ref?: string };
  };
}

@Component({
  selector: 'app-thread',
  templateUrl: './thread.html',
  styleUrl: './thread.scss',
})
export class Thread {
  readonly id = input.required<string>();
  protected readonly jobs = inject(Jobs);
  protected readonly job = signal<Job | null>(null);
  protected readonly state = signal<'loading' | 'unavailable' | 'error' | 'ready'>('loading');
  protected readonly copyStatus = signal('');
  protected readonly retry = signal(0);
  constructor() {
    effect((onCleanup) => {
      const id = this.id();
      this.retry();
      this.job.set(null);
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
      this.job.set(job);
      this.state.set('ready');
    } catch {
      if (!signal.aborted) this.state.set('error');
    }
  }

  protected async copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      this.copyStatus.set('Copied');
    } catch {
      this.copyStatus.set('Select the text and copy it manually.');
    }
  }
}
