import { measured } from './diagnostics';
import { Device } from './device';
import { Toast } from './toast/toast';
import { Composer } from './composer/composer';
import { version } from '../../package.json';
import { Component, signal, computed, inject, PendingTasks, DestroyRef } from '@angular/core';

import { BrandMark } from '../../projects/components/brand-mark/brand-mark';
import {
  BatonSkipLink,
  BatonFormField,
  BatonTextField,
  BatonInlineMessage,
  BatonFormLayout,
} from '../../projects/components/directives';
import { ThemeToggle } from '../../projects/components/theme-toggle/theme-toggle';
import { Connection, Client, originOf } from './connection/connection';
import { Recent } from './recent/recent';
import { Thread } from './thread/thread';
import { Jobs } from './jobs';
import { HistoryPage } from './history/history';
import { SignOut } from './sign-out/sign-out';
import { SessionStore, Pair } from './session-store';

@Component({
  selector: 'app-root',
  imports: [
    Toast,
    Recent,
    Thread,
    Composer,
    HistoryPage,
    Connection,
    SignOut,
    ThemeToggle,
    BrandMark,
    BatonSkipLink,
    BatonFormField,
    BatonTextField,
    BatonInlineMessage,
    BatonFormLayout,
  ],
  host: {
    '(window:keydown.escape)': 'closeMenu()',
    '(window:offline)': 'recheck()',
    '(window:online)': 'recheck()',
    '(window:focus)': 'resume()',
    '(window:pagehide)': 'suspend()',
    '(window:pageshow)': 'onShow($event)',
    '(window:popstate)': 'onBack()',
  },
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly device = inject(Device);
  protected readonly version = version;
  protected readonly busy = signal(false);
  protected readonly visible = signal(false);
  protected readonly message = signal('');
  protected readonly addressError = signal(false);
  protected readonly tokenError = signal(false);

  protected readonly jobs = inject(Jobs);
  private readonly store = inject(SessionStore);
  private readonly destroyRef = inject(DestroyRef);
  private generation = 0;
  protected readonly restoring = signal(true);
  protected readonly identity = signal<Client | null>(null);
  protected readonly path = signal(location.pathname);
  protected readonly menuOpen = signal(false);
  protected readonly notFound = computed(
    () =>
      !this.path().startsWith('/jobs/') &&
      !['/', '/connect', '/new', '/jobs', '/connection'].includes(this.path()),
  );

  protected closeMenu() {
    if (this.menuOpen()) {
      this.menuOpen.set(false);
      document.getElementById('menu-toggle')?.focus();
    }
  }

  private connect() {
    this.menuOpen.set(false);
    this.path.set('/connect');
    history.replaceState(null, '', '/connect');
  }

  protected readonly status = signal('Connected');
  protected readonly checked = signal(0);

  protected navigate(event: MouseEvent, path: string) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    this.go(path);
  }

  protected go(path: string) {
    this.jobs.draft.stopVoice?.();
    this.menuOpen.set(false);
    if (!this.identity()) return this.connect();
    if (this.path() !== path) history.pushState(null, '', path);
    this.path.set(path);
    requestAnimationFrame(() => document.getElementById('main')?.focus());
  }

  protected async recheck() {
    if (this.identity() && !navigator.onLine) {
      this.status.set('Unreachable');
      this.jobs.outage();
      this.jobs.restored.set(null);
      return;
    }
    if (!this.identity() || this.busy() || this.status() === 'Checking') return;
    const generation = this.generation;
    this.status.set('Checking');
    try {
      const record = await this.store.read();
      if (record.generation !== generation || !record.pair || !this.identity()) return;
      await this.check(record.pair.origin, record.pair.token, record.pair);
    } finally {
      if (generation === this.generation) {
        this.checked.set(Date.now());
        if (this.status() === 'Checking') {
          this.status.set('Unreachable');
          this.jobs.outage();
          this.jobs.restored.set(null);
        } else if (this.jobs.offline() && this.status() === 'Connected') {
          await this.jobs.reconcile();
        }
      }
    }
  }
  protected readonly confirmed = signal(false);

  protected readonly rejected = signal(false);
  protected readonly accessError = signal('');
  protected readonly remaining = signal(0);
  private deadline = 0;
  private timer?: number;

  protected readonly signingOut = signal(false);
  protected readonly cleanupError = signal('');
  private readonly channel = new BroadcastChannel('baton-session');
  private activity = new AbortController();

  protected suspend() {
    this.activity.abort();
    this.identity.set(null);
    this.jobs.clear();
    this.restoring.set(true);
  }

  protected onShow(event: PageTransitionEvent) {
    if (event.persisted) location.reload();
  }

  protected onBack() {
    this.jobs.draft.stopVoice?.();
    this.path.set(location.pathname);
    if (!this.identity() && !this.restoring()) this.connect();
  }

  private lock(generation: number) {
    this.activity.abort();
    this.activity = new AbortController();
    this.generation = generation;
    this.identity.set(null);
    this.jobs.clear();
    this.visible.set(false);
    this.confirmed.set(false);
    this.accessError.set('');
    this.message.set('Signed out. Your token was removed from this device.');
    this.connect();
  }

  protected async signOut() {
    this.jobs.draft.stopVoice?.();
    if (this.signingOut()) return;
    this.signingOut.set(true);
    this.cleanupError.set('');
    try {
      await this.forget();
      this.lock(this.generation);
    } catch {
      this.cleanupError.set('Could not remove access. Check site storage and try again.');
    } finally {
      this.signingOut.set(false);
    }
  }

  protected resume() {
    if (!navigator.onLine || document.querySelector('app-sign-out dialog[open]')) return;
    if (this.signingOut() || !this.identity() || this.busy() || this.restoring()) return;
    void this.recheck();
  }

  private cooldown(header: string | null) {
    const value = header?.trim() || '60';
    const now = Date.now();
    const end = /^\d+$/.test(value) ? now + Number(value) * 1000 : Date.parse(value);
    this.deadline = Number.isFinite(end) ? end : now + 60000;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((this.deadline - Date.now()) / 1000));
      this.remaining.set(seconds);
      const clock = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
      this.message.set(
        seconds ? 'Too many tries. Try again in ' + clock : '0:00 — Ready to retry.',
      );
      if (seconds) this.timer = window.setTimeout(tick, 250);
    };
    tick();
  }

  constructor() {
    this.jobs.check = () => void this.recheck();
    this.jobs.editDraft = () => this.go('/new');
    this.jobs.openJob = (id) => this.go('/jobs/' + id);
    this.channel.onmessage = ({ data }) => {
      if (Number.isSafeInteger(data) && data > this.generation) this.lock(data);
    };
    this.destroyRef.onDestroy(() => {
      clearTimeout(this.timer);
      this.activity.abort();
      this.channel.close();
    });
    inject(PendingTasks).run(() => this.restore());
  }

  private async restore() {
    try {
      const snapshot = await this.store.read();
      if (snapshot.generation < this.generation) return;
      this.generation = snapshot.generation;
      if (snapshot.pair) await this.check(snapshot.pair.origin, snapshot.pair.token, snapshot.pair);
    } catch {
      this.message.set('Enable site storage to connect on this device.');
    } finally {
      if (!this.identity() && !this.notFound()) this.connect();
      this.restoring.set(false);
    }
  }

  protected async check(address: string, token: string, saved?: Pair) {
    if (this.busy() || Date.now() < this.deadline) return;
    clearTimeout(this.timer);
    this.remaining.set(0);
    this.rejected.set(false);
    const { signal } = this.activity;
    const url = originOf(address);
    this.addressError.set(!url);
    this.tokenError.set(!/^tutti_\S{43}$/.test(token));
    if (!url || this.addressError() || this.tokenError()) return;
    this.visible.set(false);
    this.busy.set(true);
    this.message.set('');
    try {
      const response = await measured('identity', url.origin + '/api/client', {
        headers: { Authorization: 'Bearer ' + token },
        credentials: 'omit',
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
      });
      if (signal.aborted) return;
      if (!response.ok) {
        if (response.status === 401) {
          if (saved) {
            this.identity.set(null);
            this.jobs.clear();
            this.connect();
            this.accessError.set('Your token was revoked. Ask the owner for a new token.');
            await this.forget();
          } else {
            this.rejected.set(true);
            this.message.set('Token rejected. Ask the owner for a new token.');
          }
        } else if (response.status === 429) {
          this.cooldown(response.headers.get('Retry-After'));
        } else {
          this.message.set('Tutti refused the check. Verify the token and allowed origin.');
        }
        return;
      }
      const client = await response.json();
      if (signal.aborted) return;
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
        this.identity.set(null);
        this.jobs.clear();
        this.connect();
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
          if (signal.aborted) return;
          if (!stored) {
            this.message.set('Session changed. Reload to continue.');
            return;
          }
          this.generation++;
          this.confirmed.set(true);
          this.message.set('Connected as ' + client.name);
          await new Promise((resolve) => setTimeout(resolve, 600));
        }
        if (
          this.destroyRef.destroyed ||
          (await this.store.read()).generation !== this.generation ||
          signal.aborted
        )
          return;
      } catch {
        this.message.set('Enable site storage to connect on this device.');
        return;
      }
      if (!this.identity()) {
        const destination =
          saved && !['/', '/connect'].includes(location.pathname) ? location.pathname : '/new';
        if (destination !== location.pathname) history.replaceState(null, '', destination);
        this.path.set(destination);
      }
      this.activate({ id: client.id, name: client.name, host: url.host, origin: url.origin });
    } catch {
      if (signal.aborted) return;
      if (saved && this.identity()) return;
      if (saved) {
        this.accessError.set(
          'Could not verify access to ' + url.host + '. Check your network or sign in again.',
        );
        return;
      }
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

  protected async signInAgain() {
    if (this.busy()) return;
    this.busy.set(true);
    try {
      await this.forget();
      this.accessError.set('');
    } catch {
      this.accessError.set('Unable to clear stored access. Check browser storage.');
    } finally {
      this.busy.set(false);
    }
  }

  private async forget() {
    const expected = this.generation;
    if (await this.store.replace(expected)) {
      this.generation = expected + 1;
      this.channel.postMessage(this.generation);
    } else {
      const current = await this.store.read();
      if (current.pair) throw Error('Session changed');
      this.generation = current.generation;
    }
  }
  private activate(client: Client) {
    this.status.set('Connected');
    this.checked.set(Date.now());
    this.jobs.bind(this.generation, client.id, () => {
      this.jobs.clear();
      this.identity.set(null);
      this.connect();
      this.accessError.set('Your token was revoked. Ask the owner for a new token.');
      void this.forget();
    });
    this.identity.set(client);
  }
  protected readonly replace = async (value: string, signal: AbortSignal, address = false) => {
    const client = this.identity();
    const generation = this.generation;
    if (!client || signal.aborted) return false;
    const saved = await this.store.read();
    if (saved.generation !== generation || !saved.pair || saved.pair.id !== client.id) return false;
    const origin = address ? originOf(value)?.origin : client.origin;
    if (!origin) return false;
    const token = address ? saved.pair.token : value;
    const response = await measured('identity', origin + '/api/client', {
      headers: { Authorization: 'Bearer ' + token },
      redirect: 'error',
      credentials: 'omit',
      cache: 'no-store',
      signal: AbortSignal.any([this.activity.signal, signal, AbortSignal.timeout(15000)]),
    });
    if (!response.ok) return false;
    const verified = await response.json();
    if (
      typeof verified?.id !== 'string' ||
      !verified.id.trim() ||
      typeof verified.name !== 'string' ||
      !verified.name.trim() ||
      signal.aborted ||
      generation !== this.generation
    )
      return false;
    if (address && verified.id !== client.id) return false;
    const pair = { origin, token, id: verified.id };
    if (!(await this.store.replace(generation, pair))) return false;
    this.activity.abort();
    this.activity = new AbortController();
    this.generation++;
    this.channel.postMessage(this.generation);
    this.jobs.clear();
    this.busy.set(false);
    this.activate({ origin, host: new URL(origin).host, id: verified.id, name: verified.name });
    void this.jobs.refresh();
    return true;
  };
}
