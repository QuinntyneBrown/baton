import { ModalFocus } from '../modal-focus';
import { Device } from '../device';
import { Component, signal, inject, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { version } from '../../../package.json';
import { BrandMark } from '../../../projects/components/brand-mark/brand-mark';

export function originOf(address: string) {
  return /^https:\/\/[^/@?#\\\s]+\/?$/i.test(address) ? URL.parse(address) : null;
}
export interface Client {
  id: string;
  name: string;
  host: string;
  origin: string;
}

@Component({
  selector: 'app-connection',
  imports: [ModalFocus, DatePipe, BrandMark],
  templateUrl: './connection.html',
  styleUrl: './connection.scss',
})
export class Connection {
  readonly device = inject(Device);
  readonly client = input.required<Client>();
  readonly status = input.required<string>();
  readonly checked = input.required<number>();
  readonly check = output<void>();
  protected readonly version = version;
  readonly replace =
    input.required<(token: string, signal: AbortSignal, address?: boolean) => Promise<boolean>>();
  protected destination = signal('');
  protected originOf = originOf;
  protected pending = signal(false);
  protected failure = signal('');
  protected reveal = signal(false);
  private controller?: AbortController;
  protected reset(field: HTMLInputElement) {
    this.controller?.abort();
    this.reveal.set(false);
    this.failure.set('');
    field.value = '';
  }
  ngOnDestroy() {
    this.controller?.abort();
  }
  protected async save(dialog: HTMLDialogElement, field: HTMLInputElement, address = false) {
    if (this.pending()) return;
    const value = field.value;
    this.reveal.set(false);
    if (address && !originOf(value)) {
      this.failure.set(
        'Enter an HTTPS host and optional port without credentials, path, query or fragment.',
      );
      return;
    }
    if (!address && !/^tutti_\S{43}$/.test(value)) {
      this.failure.set(
        'Enter tutti_ and 43 characters. ' +
          value.replace(/^tutti_/, '').length +
          ' of 43 entered.',
      );
      return;
    }
    this.failure.set('');
    this.pending.set(true);
    const run = (this.controller = new AbortController());
    try {
      if (await this.replace()(value, run.signal, address)) {
        dialog.close();
        this.reset(field);
        return;
      }
    } catch {
      /* Keep the original verified session on failure. */
    } finally {
      this.pending.set(false);
    }
    if (!run.signal.aborted)
      this.failure.set(
        address
          ? 'Could not verify this address for the same client. Your address is unchanged.'
          : 'Could not verify the replacement. Your token is unchanged.',
      );
  }
}
