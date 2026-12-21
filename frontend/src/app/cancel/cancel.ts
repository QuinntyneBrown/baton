import { ModalFocus } from '../modal-focus';
import { Component, computed, inject, input, output, signal, DestroyRef } from '@angular/core';
import type { Job } from '../thread/thread';
import { Jobs, active } from '../jobs';

@Component({
  imports: [ModalFocus],
  selector: 'app-cancel',
  templateUrl: './cancel.html',
  styleUrl: './cancel.scss',
})
export class Cancel {
  readonly job = input.required<Job>();
  readonly finished = output<Job>();
  private readonly jobs = inject(Jobs);
  private readonly ref = inject(DestroyRef);
  protected readonly pending = signal(false);
  protected readonly failed = signal(false);
  protected readonly dependants = computed(() =>
    this.jobs.rows().filter((row) => active(row) && row.dependsOn?.includes(this.job().jobId)),
  );
  protected async cancel() {
    const job = this.job();
    if (this.pending() || job.cancelRequested || !active(job)) return;
    this.pending.set(true);
    this.failed.set(false);
    try {
      const response = await this.jobs.request('/' + job.jobId + '/cancel', { method: 'POST' });
      if (this.ref.destroyed) return;
      if (response.status === 202) {
        const answer = await response.json();
        if (answer.jobId === job.jobId && answer.cancelRequested && active(answer)) return;
      }
    } catch {
      /* Recheck before offering another request. */
    }
    if (this.ref.destroyed) return;
    try {
      const response = await this.jobs.request('/' + job.jobId);
      if (!response.ok) throw Error();
      const current: Job = await response.json();
      if (this.ref.destroyed || current.jobId !== job.jobId || !this.jobs.owns(current))
        throw Error();
      if (['Cancelled', 'Succeeded', 'Failed'].includes(current.status)) {
        this.finished.emit({ ...job, ...current });
        return;
      }
      if (current.cancelRequested) return;
    } catch {
      /* Retain the last confirmed status. */
    }
    this.pending.set(false);
    this.failed.set(true);
  }
}
