import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class LoaderService {
  readonly loading = signal(false);
  readonly message = signal<string | null>(null);

  show(msg?: string) {
    this.message.set(msg ?? null);
    this.loading.set(true);
  }

  hide() {
    this.loading.set(false);
    this.message.set(null);
  }
}
