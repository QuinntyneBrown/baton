import { signal, computed } from '@angular/core';

export class Draft {
  readonly prompt = signal('');
  readonly override = signal<string | undefined>(undefined);
  readonly title = computed(() => this.override() ?? this.prompt().split('\n', 1)[0].trim());
  readonly kind = signal('implement');
  readonly pending = signal(false);
  readonly uncertain = signal(false);
  readonly problem = signal('');
  readonly url = signal('');
  readonly ref = signal('');
  readonly push = signal(false);
  readonly capabilities = signal<string[]>([]);
  readonly capability = signal('');
  readonly capError = signal('');
  readonly validRepo = computed(() => {
    const url = this.url().trim();
    if (!url) return true;
    const parsed = URL.parse(url);
    return (
      url.length <= 2048 &&
      this.ref().length <= 255 &&
      (/^git@[a-zA-Z0-9.-]+:[^\s]+$/.test(url) ||
        !!(parsed?.host && ['ssh:', 'https:'].includes(parsed.protocol)))
    );
  });
  repository(value: string) {
    this.url.set(value);
    if (!value.trim()) {
      this.ref.set('');
      this.push.set(false);
    }
  }
  remove(name: string) {
    this.edit();
    this.capabilities.update((values) => values.filter((value) => value !== name));
    this.capError.set('');
  }
  add() {
    this.capError.set('');
    const value = this.capability().trim();
    if (!value) return true;
    const values = [...new Set([...this.capabilities(), value])];
    if (!/^[a-z0-9][a-z0-9:._-]{0,63}$/.test(value) || values.length > 16) {
      this.capError.set(
        'Use up to 16 names of 1–64 lowercase letters, digits or : . _ - starting with a letter or digit.',
      );
      return false;
    }
    this.edit();
    this.capabilities.set(values);
    this.capability.set('');
    return true;
  }
  payload() {
    const url = this.url().trim();
    return {
      prompt: this.prompt(),
      title: this.title(),
      kind: this.kind(),
      repository: url ? { url, ref: this.ref().trim() || undefined } : undefined,
      pushBranch: !!url && this.push(),
      requiredCapabilities: this.capabilities(),
    };
  }
  revision = 0;

  edit() {
    this.revision++;
    this.problem.set('');
  }
  reset() {
    this.edit();
    this.prompt.set('');
    this.repository('');
    this.capabilities.set([]);
    this.capability.set('');
    this.capError.set('');
    this.override.set(undefined);
    this.kind.set('implement');
    this.uncertain.set(false);
  }
}
