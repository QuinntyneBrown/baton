import { Component, signal } from '@angular/core';

@Component({
  selector: 'baton-theme-toggle',
  templateUrl: './theme-toggle.html',
  styleUrl: './theme-toggle.scss',
})
export class ThemeToggle {
  protected readonly light = signal(false);

  constructor() {
    try {
      this.light.set(localStorage.getItem('baton.theme') === 'light');
    } catch {
      // Preferences are optional in a storage-restricted browser.
    }
    this.apply();
  }

  protected toggle() {
    this.light.update((value) => !value);
    const theme = this.apply();
    try {
      localStorage.setItem('baton.theme', theme);
    } catch {
      // Keep the palette for this page even when preferences cannot be saved.
    }
  }

  private apply() {
    const theme = this.light() ? 'light' : 'dark';
    document.documentElement.dataset['theme'] = theme;
    return theme;
  }
}
