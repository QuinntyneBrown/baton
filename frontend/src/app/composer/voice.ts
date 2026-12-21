import { signal } from '@angular/core';
import { Draft } from '../draft';

interface Recognition {
  start(): void;
  abort(): void;
  onstart: () => void;
  onspeechend: () => void;
  onend: () => void;
  onerror: (event: { error: string }) => void;
  onresult: (event: {
    resultIndex: number;
    results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
  }) => void;
}
type Engine = new () => Recognition;
export class Voice {
  readonly listening = signal(false);
  readonly error = signal('');
  readonly busy = signal(false);
  private current?: Recognition;
  constructor(private draft: Draft) {}
  start(editor: HTMLTextAreaElement, dialog: HTMLDialogElement, confirmed = false) {
    if (this.current) return;
    this.error.set('');
    const browser = window as Window & {
      SpeechRecognition?: Engine;
      webkitSpeechRecognition?: Engine;
    };
    const API = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!API) {
      this.error.set('Speech recognition is unavailable in this browser. You can continue typing.');
      return;
    }
    if (!confirmed && !this.draft.disclosed) {
      dialog.showModal();
      return;
    }
    this.draft.disclosed = true;
    try {
      const run = (this.current = new API());
      this.draft.stopVoice = () => this.stop();
      this.busy.set(true);
      const applied = new Set<number>();
      run.onstart = () => {
        if (this.current === run) this.listening.set(true);
      };
      run.onspeechend = run.onend = () => {
        if (this.current === run) this.stop();
      };
      run.onerror = ({ error }) => {
        if (this.current !== run) return;
        this.stop();
        this.error.set(
          ['not-allowed', 'service-not-allowed', 'audio-capture'].includes(error)
            ? 'Check microphone permission in browser settings.'
            : 'Dictation interrupted. Check your microphone permission and connection.',
        );
      };
      run.onresult = ({ resultIndex, results }) => {
        if (this.current !== run) return;
        for (let i = resultIndex; i < results.length; i++) {
          if (!results[i].isFinal || applied.has(i)) continue;
          applied.add(i);
          editor.setRangeText(
            results[i][0].transcript,
            editor.selectionStart,
            editor.selectionEnd,
            'end',
          );
          editor.dispatchEvent(new Event('input', { bubbles: true }));
        }
      };
      run.start();
    } catch {
      this.stop();
      this.error.set('Check microphone permission and try dictating again.');
    }
  }
  stop() {
    const run = this.current;
    if (run) this.draft.stopVoice = undefined;
    this.current = undefined;
    this.listening.set(false);
    this.busy.set(false);
    try {
      run?.abort();
    } catch {
      /* Already stopped. */
    }
  }
}
