import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoaderService } from '../../core/services/loader.service';

@Component({
  selector: 'app-page-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (loader.loading()) {
      <div class="fixed inset-0 z-[9999] flex flex-col items-center justify-center
                  bg-white/[0.97] backdrop-blur-sm animate-fade-in">

        <!-- Anneau rotatif + Logo -->
        <div class="relative w-36 h-36 mb-7">
          <!-- Piste de fond -->
          <svg class="absolute inset-0 w-full h-full" viewBox="0 0 144 144" fill="none">
            <circle cx="72" cy="72" r="64" stroke="#e6f4ea" stroke-width="5"/>
          </svg>
          <!-- Arc animé (25 % du cercle, sens horaire) -->
          <svg class="absolute inset-0 w-full h-full coskas-ring-svg" viewBox="0 0 144 144" fill="none">
            <circle cx="72" cy="72" r="64"
                    stroke="#00882a" stroke-width="5"
                    stroke-dasharray="402" stroke-dashoffset="301"
                    stroke-linecap="round"/>
          </svg>
          <!-- Logo COSKAS centré -->
          <div class="absolute inset-[14px] rounded-full overflow-hidden
                      ring-4 ring-coskas-pale shadow-md">
            <img src="assets/logo.jpg" alt="COSKAS" class="w-full h-full object-cover"/>
          </div>
        </div>

        <!-- Nom de l'application -->
        <h1 class="font-display text-4xl font-bold text-coskas-dark tracking-wide mb-1 select-none">
          COSKAS
        </h1>
        <p class="text-[10px] text-coskas-muted tracking-[0.3em] uppercase mb-9 select-none">
          Système de cotisations
        </p>

        <!-- Trois points rebondissants -->
        <div class="flex items-center gap-2.5 mb-5">
          <span class="w-2 h-2 rounded-full bg-coskas-green       coskas-dot" style="animation-delay:0ms"></span>
          <span class="w-2 h-2 rounded-full bg-coskas-green/70    coskas-dot" style="animation-delay:180ms"></span>
          <span class="w-2 h-2 rounded-full bg-coskas-green/40    coskas-dot" style="animation-delay:360ms"></span>
        </div>

        <!-- Message optionnel -->
        @if (loader.message()) {
          <p class="text-xs text-coskas-muted animate-fade-in tracking-wide">
            {{ loader.message() }}
          </p>
        }
      </div>
    }
  `,
})
export class PageLoaderComponent {
  readonly loader = inject(LoaderService);
}
