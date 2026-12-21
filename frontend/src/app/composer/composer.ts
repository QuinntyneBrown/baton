import { Component, computed, input, signal } from '@angular/core';
import { BatonComposer, BatonStarter } from '../../../projects/components/directives';
import { Client } from '../connection/connection';

@Component({
  selector: 'app-composer',
  imports: [BatonComposer, BatonStarter],
  templateUrl: './composer.html',
  styleUrl: './composer.scss',
})
export class Composer {
  readonly client = input.required<Client>();
  readonly starters = input(true);
  readonly examples = [
    { kind: 'Review', text: 'Review the last commit on main and list anything risky' },
    { kind: 'Test', text: 'Find the failing tests and fix them on a branch' },
    { kind: 'Spec', text: 'Write a one-page spec from a rough idea' },
  ];
  readonly kinds = ['Implement', 'Spec', 'Design', 'Test', 'Review', 'Custom'];
  readonly prompt = signal('');
  readonly kind = signal('implement');
  readonly override = signal<string | undefined>(undefined);
  readonly title = computed(() => this.override() ?? this.prompt().split('\n', 1)[0].trim());
  readonly count = computed(() => this.prompt().length.toLocaleString('en-US'));
  readonly expanded = signal(false);
  readonly attempted = signal(false);
  readonly badPrompt = computed(
    () => this.attempted() && (!this.prompt().trim() || this.prompt().length > 65536),
  );
  readonly badTitle = computed(
    () => this.attempted() && (!this.title().trim() || this.title().length > 200),
  );
  key(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229 || event.shiftKey)
      return;
    event.preventDefault();
    if (!event.repeat) this.send();
  }
  send() {
    this.attempted.set(true);
    if (this.badTitle()) this.expanded.set(true);
    if (this.badTitle() || this.badPrompt()) return;
  }
}
