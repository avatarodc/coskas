import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  host: { class: 'block' },
  template: `
    <div class="flex flex-col items-center justify-center" [class.py-10]="padding">
      <!-- Anneau SVG — r=18, circ≈113, offset=85 → arc de 25 % -->
      <svg class="coskas-inline-ring" [class]="sizeClass" viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="22" r="18" stroke="#e6f4ea"  stroke-width="3.5"/>
        <circle cx="22" cy="22" r="18" stroke="#00882a" stroke-width="3.5"
                stroke-dasharray="113" stroke-dashoffset="85"
                stroke-linecap="round"/>
      </svg>
      @if (message) {
        <p class="text-sm text-coskas-muted mt-3 text-center">{{ message }}</p>
      }
    </div>
  `,
})
export class LoadingSpinnerComponent {
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() message = '';
  @Input() padding = true;

  get sizeClass(): string {
    return { sm: 'w-6 h-6', md: 'w-10 h-10', lg: 'w-14 h-14' }[this.size];
  }
}
