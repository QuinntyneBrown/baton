import type { Job } from './thread/thread';
import { signal, computed } from '@angular/core';

export class Draft {
  readonly prompt = signal('');
  readonly override = signal<string | undefined>(undefined);
  readonly title = computed(() => this.override() ?? this.prompt().split('\n', 1)[0].trim());
  readonly kind = signal('implement');
  readonly pending = signal(false);
  readonly uncertain = signal(false);
  readonly problem = signal('');
  readonly minutes = signal('45');
  readonly priority = signal('normal');
  readonly attempts = signal('3');
  readonly validMinutes = computed(() => this.inRange(this.minutes(), 240));
  readonly validAttempts = computed(() => this.inRange(this.attempts(), 5));
  private inRange(text: string, max: number) {
    const n = Number(text);
    return Number.isInteger(n) && n >= 1 && n <= max;
  }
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
  readonly dependency = signal('');
  readonly dependencies = signal<string[]>([]);
  readonly key = signal('');
  readonly validKey = computed(
    () => !this.key() || (!!this.key().trim() && this.key().length <= 128),
  );
  readonly json = signal(false);
  readonly schema = signal('');
  readonly parsedSchema = computed(() => {
    try {
      const value = JSON.parse(this.schema());
      return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
    } catch {
      return null;
    }
  });
  payload() {
    const url = this.url().trim();
    return {
      prompt: this.prompt(),
      dedupKey: this.key() || undefined,
      output: this.json() ? { format: 'json', schema: this.parsedSchema() } : { format: 'text' },
      priority: this.priority(),
      maxAttempts: Number(this.attempts()),
      timeLimitSeconds: Number(this.minutes()) * 60,
      title: this.title(),
      kind: this.kind(),
      repository: url ? { url, ref: this.ref().trim() || undefined } : undefined,
      pushBranch: !!url && this.push(),
      requiredCapabilities: this.capabilities(),
    };
  }
  disclosed = false;
  stopVoice?: () => void;
  revision = 0;

  edit() {
    this.revision++;
    this.problem.set('');
  }
  restore(source: Job['draft']) {
    this.reset();
    this.prompt.set(source.prompt);
    this.override.set(source.title);
    this.kind.set(source.kind.toLowerCase());
    this.repository(source.repository?.url ?? '');
    this.ref.set(source.repository?.ref ?? '');
    this.push.set(!!source.repository && !!source.pushBranch);
    this.capabilities.set([...(source.requiredCapabilities ?? [])]);
    this.dependencies.set([...(source.dependsOn ?? [])]);
    this.minutes.set(String((source.timeLimitSeconds ?? 2700) / 60));
    this.priority.set(source.priority?.toLowerCase() ?? 'normal');
    this.attempts.set(String(source.maxAttempts ?? 3));
    this.json.set(source.output?.format?.toLowerCase() === 'json');
    this.schema.set(source.output?.schema ? JSON.stringify(source.output.schema, null, 2) : '');
    this.key.set(source.dedupKey ?? '');
  }
  reset() {
    this.edit();
    this.prompt.set('');
    this.dependency.set('');
    this.dependencies.set([]);
    this.key.set('');
    this.json.set(false);
    this.schema.set('');
    this.repository('');
    this.priority.set('normal');
    this.minutes.set('45');
    this.attempts.set('3');
    this.capabilities.set([]);
    this.capability.set('');
    this.capError.set('');
    this.override.set(undefined);
    this.kind.set('implement');
    this.uncertain.set(false);
  }
}
