import { version } from '../../package.json';
import { Component, signal } from '@angular/core';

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

  protected async check(address: string, token: string) {
    if (this.busy()) return;
    const url = URL.parse(address);
    if (!url || !/^https:\/\/[^/@?#\\\s]+\/?$/i.test(address)) {
      this.message.set('Enter an HTTPS address with just a host and optional port.');
      return;
    }
    if (!/^tutti_\S{43}$/.test(token)) {
      this.message.set('Enter tutti_ followed by 43 characters without spaces.');
      return;
    }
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
      if (typeof client?.name !== 'string' || !client.name || !client.id) {
        this.message.set('Tutti returned an incomplete identity.');
        return;
      }
      this.message.set('Connected as ' + client.name);
    } catch {
      this.message.set(
        'Could not verify ' +
          url.host +
          '. Check the address, network and allowed origin in Tutti.',
      );
    } finally {
      this.busy.set(false);
    }
  }
}
