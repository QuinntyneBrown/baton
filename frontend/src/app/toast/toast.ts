import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { Jobs, Summary } from '../jobs';
import type { Job } from '../thread/thread';
@Component({ selector: 'app-toast', templateUrl: './toast.html', styleUrl: './toast.scss' })
export class Toast {
  readonly row = input.required<Summary>();
  private jobs = inject(Jobs);
  private ref = inject(DestroyRef);
  protected error = signal(false);
  private remaining = 8000;
  private start = 0;
  private timer?: number;
  private paused = new Set<string>();
  protected get tone() {
    switch (this.row().status) {
      case 'Failed':
        return 'danger';
      case 'Succeeded':
        return 'success';
      case 'Queued':
        return 'warning';
      default:
        return 'info';
    }
  }
  protected get details() {
    const row = this.row();
    if (row.waiting?.message || row.reason) return row.waiting?.message || row.reason;
    if (row.startedAt && row.completedAt)
      return (
        Math.max(0, Math.round((Date.parse(row.completedAt) - Date.parse(row.startedAt)) / 1000)) +
        ' seconds'
      );
    return row.node;
  }
  ngOnInit() {
    this.resume('init');
  }
  ngOnDestroy() {
    clearTimeout(this.timer);
  }
  protected pause(key: string) {
    if (!this.paused.size) {
      clearTimeout(this.timer);
      this.remaining -= performance.now() - this.start;
    }
    this.paused.add(key);
  }
  protected resume(key: string) {
    this.paused.delete(key);
    if (this.paused.size || this.tone === 'danger') return;
    this.start = performance.now();
    this.timer = window.setTimeout(() => this.dismiss(), this.remaining);
  }
  protected dismiss() {
    this.jobs.alerts.update((rows) => rows.filter((row) => row !== this.row()));
  }
  protected view() {
    this.jobs.openJob?.(this.row().jobId);
    this.dismiss();
  }
  protected async again() {
    try {
      const response = await this.jobs.request('/' + this.row().jobId);
      if (!response.ok) throw Error();
      const job: Job = await response.json();
      if (
        this.ref.destroyed ||
        job.jobId !== this.row().jobId ||
        job.status !== 'Failed' ||
        !this.jobs.owns(job) ||
        this.jobs.draft.pending()
      )
        throw Error();
      this.jobs.draft.restore(job.draft);
      this.jobs.editDraft?.();
      this.dismiss();
    } catch {
      this.error.set(true);
    }
  }
}
