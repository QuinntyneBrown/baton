import { Component, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { version } from '../../../package.json';
import { BrandMark } from '../../../projects/components/brand-mark/brand-mark';

export interface Client {
  id: string;
  name: string;
  host: string;
  origin: string;
}

@Component({
  selector: 'app-connection',
  imports: [DatePipe, BrandMark],
  templateUrl: './connection.html',
  styleUrl: './connection.scss',
})
export class Connection {
  readonly client = input.required<Client>();
  readonly status = input.required<string>();
  readonly checked = input.required<number>();
  readonly check = output<void>();
  protected readonly version = version;
}
