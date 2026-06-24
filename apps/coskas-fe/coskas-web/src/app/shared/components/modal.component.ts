import { Component, effect, inject, input, output, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  template: `
    @if (open()) {
      <!-- Backdrop -->
      <div class="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
           (click)="!persistent() && closed.emit()"></div>

      <!-- Boîte de dialogue -->
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div class="relative pointer-events-auto bg-white dark:bg-[#1a1a1a] rounded-lg
                    border border-gray-200 dark:border-gray-700
                    w-full flex flex-col max-h-[90vh] animate-fade-in"
             [class]="sizeClass()"
             (click)="$event.stopPropagation()">

          <!-- Header -->
          <div class="flex items-center justify-between px-5 py-3.5 border-b border-gray-200
                      bg-coskas-green rounded-t-lg flex-shrink-0">
            <div class="flex items-center gap-2">
              @if (icon()) {
                <span class="text-white/80" [innerHTML]="icon()"></span>
              }
              <h3 class="font-display text-sm font-bold text-white">{{ title() }}</h3>
            </div>
            @if (!persistent()) {
              <button (click)="closed.emit()"
                      class="p-1 rounded text-white/60 hover:text-white
                             hover:bg-white/10 transition-colors">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            }
          </div>

          <!-- Contenu -->
          <div class="p-5 overflow-y-auto dark:text-gray-200">
            <ng-content></ng-content>
          </div>
        </div>
      </div>
    }
  `,
})
export class ModalComponent {
  open       = input(false);
  title      = input('');
  icon       = input('');
  persistent = input(false);
  size       = input<'sm' | 'md' | 'lg' | 'xl'>('md');
  closed     = output();

  private platformId = inject(PLATFORM_ID);

  constructor() {
    effect(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      document.body.style.overflow = this.open() ? 'hidden' : '';
    });
  }

  sizeClass = () => ({
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  })[this.size()];
}
