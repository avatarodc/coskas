import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  isDark = signal(false);

  init() {
    const saved        = localStorage.getItem('coskas-theme');
    const prefersDark  = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.apply(saved === 'dark' || (!saved && prefersDark));
  }

  toggle() { this.apply(!this.isDark()); }

  private apply(dark: boolean) {
    this.isDark.set(dark);
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('coskas-theme', dark ? 'dark' : 'light');
  }
}
