import { version } from '../../package.json';
import { Component, signal, inject, PendingTasks, DestroyRef } from '@angular/core';

import { SessionStore, Pair } from './session-store';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly version = version;
  protected readonly busy = signal(false);
  protected readonly visible = signal(false);
  protected readonly message = signal('');
  protected readonly addressError = signal(false);
  protected readonly tokenError = signal(false);

  private readonly store = inject(SessionStore);
  private readonly destroyRef = inject(DestroyRef);
  private generation = 0;
  protected readonly restoring = signal(true);
  protected readonly identity = signal<{ name: string; host: string } | null>(null);
  protected readonly confirmed = signal(false);

  constructor() {
    inject(PendingTasks).run(() => this.restore());
  }

  private async restore() {
    try {
      const snapshot = await this.store.read();
      this.generation = snapshot.generation;
      if (snapshot.pair) await this.check(snapshot.pair.origin, snapshot.pair.token, snapshot.pair);
    } catch {
      this.message.set('Enable site storage to connect on this device.');
    } finally {
      if (!this.identity()) history.replaceState(null, '', '/connect');
      this.restoring.set(false);
    }
  }

  protected async check(address: string, token: string, saved?: Pair) {
    if (this.busy()) return;
    const url = URL.parse(address);
    this.addressError.set(!url || !/^https:\/\/[^/@?#\\\s]+\/?$/i.test(address));
    this.tokenError.set(!/^tutti_\S{43}$/.test(token));
    if (!url || this.addressError() || this.tokenError()) return;
    this.visible.set(false);
    this.busy.set(true);
    this.message.set('');
    try {
      const response = await fetch(url.origin + '/api/client', {
        headers: { Authorization: 'Bearer ' + token },
        credentials: 'omit',
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) {
        if (saved && response.status === 401) await this.forget();
        this.message.set(
          response.status === 401
            ? 'Token rejected. Ask the owner for a new token.'
            : response.status === 429
              ? 'Too many requests. Try again later.'
              : 'Tutti refused the check. Verify the token and allowed origin.',
        );
        return;
      }
      const client = await response.json();
      if (
        typeof client?.name !== 'string' ||
        !client.name.trim() ||
        typeof client.id !== 'string' ||
        !client.id.trim()
      ) {
        this.message.set('Tutti returned an incomplete identity.');
        return;
      }
      if (saved && saved.id !== client.id) {
        await this.forget();
        this.message.set('Client identity changed. Sign in again.');
        return;
      }
      try {
        if (!saved) {
          const stored = await this.store.replace(this.generation, {
            origin: url.origin,
            token,
            id: client.id,
          });
          if (!stored) {
            this.message.set('Session changed. Reload to continue.');
            return;
          }
          this.generation++;
          this.confirmed.set(true);
          this.message.set('Connected as ' + client.name);
          await new Promise((resolve) => setTimeout(resolve, 600));
        }
        if (this.destroyRef.destroyed || (await this.store.read()).generation !== this.generation)
          return;
      } catch {
        this.message.set('Enable site storage to connect on this device.');
        return;
      }
      history.replaceState(null, '', '/new');
      this.identity.set({ name: client.name, host: url.host });
    } catch {
      this.message.set(
        'Could not verify ' +
          url.host +
          '. Check the address, network and allowed origin in Tutti.',
      );
    } finally {
      this.confirmed.set(false);
      this.busy.set(false);
    }
  }

  private async forget() {
    if (await this.store.replace(this.generation)) this.generation++;
  }
}
