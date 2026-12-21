import { Component, inject } from '@angular/core';
import { Jobs, relative } from '../jobs';

@Component({
  selector: 'app-history',
  templateUrl: './history.html',
  styleUrl: './history.scss',
})
export class HistoryPage {
  protected readonly jobs = inject(Jobs);
  protected readonly relative = relative;
  protected readonly labels = ['All', 'In progress', 'Succeeded', 'Failed', 'Cancelled'];
  constructor() {
    if(this.jobs.state()!=='error')void this.jobs.refresh();
  }
}
