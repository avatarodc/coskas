import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { telephoneValidator } from '../../../core/validators/phone.validator';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen flex">

      <!-- ── Panneau gauche — identité COSKAS ─────────────────── -->
      <div class="hidden lg:flex lg:w-1/2 flex-col bg-coskas-green relative overflow-hidden select-none">

        <!-- Grandes formes circulaires — écho du sceau officiel -->
        <div class="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full border-[40px] border-white/[.06]"></div>
        <div class="absolute -bottom-20 -right-20 w-[320px] h-[320px] rounded-full border-[30px] border-white/[.06]"></div>

        <div class="relative flex-1 flex flex-col items-center justify-center px-12 py-16 text-center">

          <!-- Logo officiel -->
          <div class="w-40 h-40 rounded-full bg-white p-1.5 mb-8 shrink-0 border-4 border-white/20">
            <img src="assets/logo.jpg"
                 alt="Logo COSKAS"
                 class="w-full h-full object-cover rounded-full">
          </div>

          <h1 class="font-display text-white text-4xl font-bold tracking-[.18em] mb-4">
            C.O.S.K.A.S
          </h1>

          <div class="w-8 h-[2px] bg-white/30 mx-auto mb-5"></div>

          <p class="text-white/70 text-sm leading-relaxed font-body max-w-[260px]">
            Comité d'Organisation au Service<br>
            du Khalife Ababacar SY
          </p>
        </div>

        <!-- Pied identitaire -->
        <div class="relative border-t border-white/10 px-12 py-5">
          <p class="text-white/40 text-[11px] tracking-[.16em] uppercase text-center font-body">
            Tivaouane · Sénégal · Fondé en 1968
          </p>
        </div>
      </div>

      <!-- ── Panneau droit — formulaire ────────────────────────── -->
      <div class="flex-1 flex items-center justify-center bg-white dark:bg-[#0a0a0a] px-6 py-12">

        <!-- Logo mobile uniquement -->
        <div class="absolute top-6 left-1/2 -translate-x-1/2 lg:hidden flex flex-col items-center gap-2">
          <img src="assets/logo.jpg" alt="Logo COSKAS" class="w-14 h-14 object-contain rounded-full">
        </div>

        <div class="w-full max-w-sm animate-fade-in">

          <div class="mb-8">
            <h2 class="font-display text-[2rem] font-bold text-coskas-dark leading-tight">
              Connexion
            </h2>
            <p class="text-coskas-muted text-sm mt-1 font-body">
              Accédez à votre espace de gestion
            </p>
            <div class="mt-4 h-[3px] bg-coskas-green w-8 rounded-full"></div>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-5">

            <!-- Téléphone -->
            <div class="form-group">
              <label class="form-label">Numéro de téléphone</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                </span>
                <input type="tel" formControlName="telephone"
                       class="form-input !pl-9"
                       placeholder="7XXXXXXXX"
                       autocomplete="tel">
              </div>
              @if (form.get('telephone')?.touched && form.get('telephone')?.errors?.['required']) {
                <p class="form-error">Numéro de téléphone requis.</p>
              }
              @if (form.get('telephone')?.touched && form.get('telephone')?.errors?.['telephone']) {
                <p class="form-error">Format invalide. Exemple : 77 000 00 00</p>
              }
            </div>

            <!-- Mot de passe -->
            <div class="form-group">
              <label class="form-label">Mot de passe</label>
              <div class="relative">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                  </svg>
                </span>
                <input [type]="showPwd() ? 'text' : 'password'"
                       formControlName="password"
                       class="form-input !pl-9 !pr-9"
                       placeholder="••••••••"
                       autocomplete="current-password">
                <button type="button"
                        (click)="showPwd.set(!showPwd())"
                        class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-coskas-green transition-colors">
                  @if (showPwd()) {
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"/>
                    </svg>
                  } @else {
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                    </svg>
                  }
                </button>
              </div>
              @if (form.get('password')?.touched && form.get('password')?.invalid) {
                <p class="form-error">Mot de passe requis.</p>
              }
            </div>

            <!-- Erreur serveur -->
            @if (error()) {
              <div class="flex items-center gap-2 p-3 bg-red-50 border border-red-200
                          rounded-md text-red-700 text-sm animate-fade-in">
                <svg class="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clip-rule="evenodd"/>
                </svg>
                {{ error() }}
              </div>
            }

            <button type="submit"
                    [disabled]="loading() || form.invalid"
                    class="w-full py-2.5 flex items-center justify-center gap-2 mt-1
                           rounded-lg font-medium text-sm transition-all
                           disabled:cursor-not-allowed"
                    [ngClass]="loading()
                      ? 'bg-coskas-green/70 text-white cursor-wait'
                      : form.invalid
                        ? 'bg-gray-200 text-gray-400'
                        : 'bg-coskas-green text-white hover:bg-coskas-green/90'">
              @if (loading()) {
                <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
                Connexion en cours…
              } @else {
                Se connecter
              }
            </button>

          </form>

          <p class="mt-10 text-center text-[11px] text-gray-300 font-body tracking-widest uppercase">
            COSKAS · Système de gestion des cotisations
          </p>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private auth   = inject(AuthService);
  private router = inject(Router);
  private fb     = inject(FormBuilder);

  form    = this.fb.nonNullable.group({
    telephone: ['', [Validators.required, telephoneValidator()]],
    password:  ['', Validators.required],
  });
  loading = signal(false);
  error   = signal('');
  showPwd = signal(false);

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.error.set('');
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        if (this.auth.mustChangePassword()) {
          this.router.navigate(['/changer-mot-de-passe']);
        } else if (this.auth.hasRole('MEMBRE')) {
          this.router.navigate(['/mes-cotisations']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message ?? 'Identifiants incorrects. Veuillez réessayer.');
      },
    });
  }
}
