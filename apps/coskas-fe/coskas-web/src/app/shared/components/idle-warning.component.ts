import { Component, inject } from '@angular/core';
import { IdleService } from '../../core/services/idle.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-idle-warning',
  standalone: true,
  template: `
    @if (idle.showWarning()) {
      <!-- Backdrop -->
      <div class="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm"></div>

      <!-- Modal centré -->
      <div class="fixed inset-0 z-[200] flex items-center justify-center p-4">
        <div class="bg-white rounded-lg border border-gray-200 max-w-sm w-full p-6 text-center animate-fade-in">

          <!-- Icône avertissement -->
          <div class="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
            <svg class="w-7 h-7 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
            </svg>
          </div>

          <h3 class="font-display text-lg font-semibold text-coskas-dark mb-1">Session inactive</h3>
          <p class="text-sm text-coskas-muted mb-4">
            Vous allez être déconnecté automatiquement dans
          </p>

          <!-- Compte à rebours -->
          <div class="text-5xl font-bold font-mono mb-1"
               [class]="idle.countdown() <= 10 ? 'text-red-500' : 'text-amber-500'">
            {{ idle.countdown() }}
          </div>
          <p class="text-xs text-coskas-muted mb-6">secondes</p>

          <!-- Actions -->
          <div class="flex gap-3">
            <button (click)="auth.logout()"
                    class="flex-1 px-4 py-2 rounded-lg border border-gray-200 text-sm
                           text-coskas-muted hover:bg-gray-50 transition-colors">
              Se déconnecter
            </button>
            <button (click)="idle.keepAlive()"
                    class="flex-1 px-4 py-2 rounded-md bg-coskas-green text-white text-sm
                           font-medium hover:bg-coskas-green/90 transition-colors">
              Rester connecté
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class IdleWarningComponent {
  idle = inject(IdleService);
  auth = inject(AuthService);
}
