import { Directive } from '@angular/core';

// Native dialogs make the page inert but Chrome can still tab into browser chrome.
@Directive({ selector: 'dialog', host: { '(keydown)': 'cycle($event)' } })
export class ModalFocus {
  protected cycle(event: KeyboardEvent) {
    if (event.key !== 'Tab') return;
    const dialog = event.currentTarget as HTMLDialogElement;
    const controls = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:enabled,input:enabled,a[href],select:enabled,textarea:enabled,[tabindex="0"]',
      ),
    ).filter((el) => el.tabIndex >= 0 && el.getClientRects().length);
    const first = controls[0],
      last = controls.at(-1);
    if (!first || document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }
}
