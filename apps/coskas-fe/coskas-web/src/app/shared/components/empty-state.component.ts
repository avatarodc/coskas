import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule],
  host: { class: 'block' },
  template: `
    <div [class]="wrapped ? 'card flex flex-col items-center justify-center py-14 text-center ' : 'flex flex-col items-center justify-center h-48 text-center'">
      <div class="w-14 h-14 rounded-full bg-coskas-light flex items-center justify-center mb-3">
        <svg class="w-7 h-7 text-coskas-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" [attr.d]="iconPath"/>
        </svg>
      </div>
      <p class="text-coskas-dark font-display font-bold">{{ title }}</p>
      @if (subtitle) {
        <p class="text-coskas-muted text-sm mt-1">{{ subtitle }}</p>
      }
      <ng-content/>
    </div>
  `,
})
export class EmptyStateComponent {
  @Input() title    = 'Aucun élément';
  @Input() subtitle = '';
  @Input() iconPath = 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2';
  @Input() wrapped  = true;
}
