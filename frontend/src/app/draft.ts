import { signal, computed } from '@angular/core';

export class Draft {
  readonly prompt = signal('');
  readonly override = signal<string | undefined>(undefined);
  readonly title = computed(() => this.override() ?? this.prompt().split('\n', 1)[0].trim());
  readonly kind = signal('implement');
  readonly pending = signal(false);
  readonly uncertain = signal(false);
  readonly problem = signal('');
  revision = 0;

  edit() {
    this.revision++;
    this.problem.set('');
  }
  reset() {
    this.edit();
    this.prompt.set('');
    this.override.set(undefined);
    this.kind.set('implement');
    this.uncertain.set(false);
  }
}
