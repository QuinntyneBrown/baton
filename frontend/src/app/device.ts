import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class Device {
  readonly enabled = signal(false);
  readonly pending = signal(false);
  readonly message = signal('');
  readonly dismissed = signal(false);
  private notices = new Set<Notification>();
  private readonly key = 'baton-device-alerts';
  constructor() {
    try {
      this.enabled.set(
        typeof Notification !== 'undefined' &&
          Notification.permission === 'granted' &&
          localStorage.getItem(this.key) === 'on',
      );
    } catch {}
  }
  async toggle() {
    if (this.pending()) return;
    this.message.set('');
    if (this.enabled()) {
      this.enabled.set(false);
      this.clear();
      try {
        localStorage.removeItem(this.key);
      } catch {}
      return;
    }
    if (typeof Notification === 'undefined' || !Notification.requestPermission) {
      this.message.set('Device notifications are unsupported. In-app updates remain available.');
      return;
    }
    this.pending.set(true);
    try {
      const permission =
        Notification.permission === 'default'
          ? await Notification.requestPermission()
          : Notification.permission;
      if (permission !== 'granted') {
        this.message.set(
          'Notification permission denied. Check your browser settings. In-app updates remain available.',
        );
        return;
      }
      localStorage.setItem(this.key, 'on');
      this.enabled.set(true);
    } catch {
      this.message.set('Could not enable device notifications. In-app updates remain available.');
    } finally {
      this.pending.set(false);
    }
  }
  send(id: string, status: string, open: () => void) {
    if (
      !document.hidden ||
      !this.enabled() ||
      !['Succeeded', 'Failed', 'Cancelled'].includes(status)
    )
      return;
    try {
      if (Notification.permission !== 'granted') {
        this.enabled.set(false);
        return;
      }
      const notice = new Notification('Baton · Job ' + status.toLowerCase(), {
        tag: 'baton-' + id,
        body: 'Open Baton for details.',
      });
      this.notices.add(notice);
      notice.onclose = () => this.notices.delete(notice);
      notice.onclick = () => {
        notice.close();
        open();
      };
    } catch {
      this.message.set('Device notifications are unavailable. In-app updates remain available.');
    }
  }
  clear() {
    for (const notice of this.notices) notice.close();
    this.notices.clear();
  }
}
