import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: number;
  type: ToastType;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  readonly toasts = signal<Toast[]>([]);
  private nextId = 0;

  success(message: string, ms = 4000) { this._add('success', message, ms); }
  error(message: string, ms = 5000)   { this._add('error',   message, ms); }
  warning(message: string, ms = 4000) { this._add('warning', message, ms); }
  info(message: string, ms = 3500)    { this._add('info',    message, ms); }

  remove(id: number) {
    this.toasts.update(list => list.filter(t => t.id !== id));
  }

  private _add(type: ToastType, message: string, ms: number) {
    const id = ++this.nextId;
    this.toasts.update(list => [...list, { id, type, message }]);
    setTimeout(() => this.remove(id), ms);
  }
}
