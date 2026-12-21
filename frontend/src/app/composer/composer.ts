import { ModalFocus } from '../modal-focus';
import { Voice } from './voice';
import { guid, Jobs } from '../jobs';
import { Component, inject, output, computed, input, signal } from '@angular/core';
import { BatonComposer, BatonStarter } from '../../../projects/components/directives';
import { Client } from '../connection/connection';

@Component({
  selector: 'app-composer',
  host: { '(window:keydown.escape)': 'voice.stop()', '(window:pagehide)': 'voice.stop()' },
  imports: [ModalFocus, BatonComposer, BatonStarter],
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
  readonly open = output<string>();
  protected readonly jobs = inject(Jobs);
  readonly draft = this.jobs.draft;
  readonly voice = new Voice(this.draft);
  ngOnDestroy() {
    this.voice.stop();
  }
  readonly after = input('');
  readonly dependencyError = signal('');
  readonly dependencies = computed(() => [
    ...new Set([...this.draft.dependencies(), this.after()].filter(Boolean)),
  ]);
  addDependency() {
    const id = this.draft.dependency().trim().toLowerCase();
    this.dependencyError.set('');
    if (
      id &&
      !this.jobs.rows().some((row) => row.jobId.toLowerCase() === id) &&
      this.after() !== id
    ) {
      this.dependencyError.set('Job unavailable. Choose a job from your history.');
      return false;
    }
    if (new Set([...this.dependencies(), id].filter(Boolean)).size > 32) {
      this.dependencyError.set('At most 32 prerequisites, including this thread.');
      return false;
    }
    if (id) {
      this.draft.edit();
      this.draft.dependencies.update((ids) => [...new Set([...ids, id])]);
      this.draft.dependency.set('');
    }
    return true;
  }
  removeDependency(id: string) {
    this.draft.edit();
    this.draft.dependencies.update((ids) => ids.filter((value) => value !== id));
    this.dependencyError.set('');
  }
  readonly prompt = this.draft.prompt;
  readonly kind = this.draft.kind;
  readonly override = this.draft.override;
  readonly title = this.draft.title;
  readonly count = computed(() => this.prompt().length.toLocaleString('en-US'));
  readonly expanded = signal(false);
  readonly attempted = signal(false);
  readonly badPrompt = computed(
    () => this.attempted() && (!this.prompt().trim() || this.prompt().length > 65536),
  );
  readonly badTitle = computed(
    () => this.attempted() && (!this.title().trim() || this.title().length > 200),
  );
  readonly errors = computed(() => {
    const errors = [];
    if (this.badTitle()) errors.push({ id: 'title', label: 'Title' });
    if (!this.draft.validMinutes()) errors.push({ id: 'minutes', label: 'Time limit' });
    if (!this.draft.validAttempts()) errors.push({ id: 'attempts', label: 'Attempts' });
    if (!this.draft.validRepo()) errors.push({ id: 'repo', label: 'Repository' });
    if (this.draft.json() && !this.draft.parsedSchema())
      errors.push({ id: 'schema', label: 'JSON schema' });
    if (!this.draft.validKey()) errors.push({ id: 'dedup', label: 'Dedup key' });
    return errors;
  });
  focus(id: string) {
    document.getElementById(id)?.focus();
  }
  key(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229 || event.shiftKey)
      return;
    event.preventDefault();
    if (!event.repeat) this.send();
  }
  async send() {
    this.voice.stop();
    const draft = this.draft;
    if (draft.pending() || this.jobs.offline()) return;
    this.attempted.set(true);
    const invalid = !this.addDependency() || !draft.add() || this.errors().length > 0;
    if (this.badTitle() || invalid) this.expanded.set(true);
    if (invalid) return;
    if (this.badTitle() || this.badPrompt()) return;

    const revision = draft.revision;
    const body = JSON.stringify({
      ...draft.payload(),
      dependsOn: this.dependencies().length ? this.dependencies() : undefined,
    });
    draft.pending.set(true);
    draft.uncertain.set(false);
    draft.problem.set('');
    try {
      const response = await this.jobs.request('', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });
      if (response.status === 400 || response.status === 422) {
        const problem = await response.json().catch(() => null);
        if (problem?.errors?.dependsOn) {
          draft.problem.set('Job unavailable. Check the prerequisites.');
          return;
        }
        const message = Object.values(problem?.errors ?? {}).flat()[0];
        draft.problem.set(
          typeof message === 'string' &&
            message.length <= 240 &&
            !/tutti_|bearer|[<>]/i.test(message)
            ? message
            : 'Check the job settings and try again.',
        );
        return;
      }
      if (response.status !== 202) throw Error();
      const { jobId, status, deduplicated } = await response.json();
      if (!guid.test(jobId)) throw Error();
      if (draft !== this.jobs.draft) return;
      if (revision === draft.revision) {
        draft.reset();
        this.attempted.set(false);
        this.expanded.set(false);
      }
      this.jobs.reused.set(deduplicated === true ? jobId : null);
      this.jobs.accepted = { jobId, status: status || 'Queued' };
      void this.jobs.refresh();
      this.jobs.openJob?.(jobId);
    } catch {
      draft.uncertain.set(true);
      if (draft === this.jobs.draft) this.jobs.check?.();
    } finally {
      draft.pending.set(false);
    }
  }
}
