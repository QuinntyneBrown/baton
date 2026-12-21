import { Component, inject, signal, computed } from '@angular/core';
import { Jobs, relative, active } from '../jobs';

@Component({
  selector: 'app-history',
  templateUrl: './history.html',
  styleUrl: './history.scss',
})
export class HistoryPage {
  protected readonly jobs = inject(Jobs);
  protected readonly relative = relative;
  protected readonly labels = ['All', 'In progress', 'Succeeded', 'Failed', 'Cancelled'];
  protected readonly tab = signal(0);
  protected readonly query = signal('');
  private readonly index = computed(() =>
    this.jobs.rows().map((row) => ({
      row,
      title: row.title.toLowerCase(),
      id: row.jobId.toLowerCase(),
    })),
  );
  protected readonly matches = computed(() => {
    const tab = this.tab();
    const query = this.query().trim().toLowerCase();
    return this.index()
      .filter(
        ({ row, title, id }) =>
          (tab === 0 ||
            (tab === 1
              ? active(row)
              : row.status.toLowerCase() === this.labels[tab].toLowerCase())) &&
          (title.includes(query) || id.includes(query)),
      )
      .map((entry) => entry.row);
  });
  protected move(event: KeyboardEvent) {
    const n = this.labels.length;
    const positions: Record<string, number> = {
      ArrowLeft: (this.tab() + n - 1) % n,
      ArrowRight: (this.tab() + 1) % n,
      Home: 0,
      End: n - 1,
    };
    const index = positions[event.key];
    if (index === undefined) return;
    event.preventDefault();
    this.tab.set(index);
    document.getElementById('filter-' + index)?.focus();
  }
  constructor() {
    if (this.jobs.state() !== 'error') void this.jobs.refresh();
  }
}
