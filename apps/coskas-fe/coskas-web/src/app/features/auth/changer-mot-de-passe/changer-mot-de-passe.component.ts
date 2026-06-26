import { Component, signal, inject } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
  selector: 'app-changer-mot-de-passe',
  standalone: true,
  imports: [CommonModule, NgTemplateOutlet, ReactiveFormsModule],
  template: `
    <!-- Mode forcé (sans layout) -->
    @if (auth.mustChangePassword()) {
      <div class="min-h-screen bg-gradient-to-br from-coskas-primary/5 to-coskas-secondary/5
                  flex items-center justify-center p-4">
        <div class="w-full max-w-md">
          <div class="text-center mb-8">
            <div class="inline-flex items-center justify-center w-16 h-16 rounded-lg
                        bg-coskas-green text-white text-2xl font-bold mb-4">C</div>
            <h1 class="text-2xl font-bold text-coskas-dark">Changement de mot de passe</h1>
            <p class="text-coskas-muted mt-2 text-sm">
              Pour des raisons de sécurité, vous devez définir un nouveau mot de passe avant de continuer.
            </p>
          </div>
          <div class="card p-8">
            <ng-container *ngTemplateOutlet="formulaire; context: { forced: true }"/>
          </div>
          <p class="text-center text-xs text-coskas-muted mt-6">
            <button class="underline hover:text-coskas-green" (click)="auth.logout()">
              Se déconnecter
            </button>
          </p>
        </div>
      </div>
    }

    <!-- Mode volontaire (dans le layout principal) -->
    @if (!auth.mustChangePassword()) {
      <div class="animate-fade-in max-w-lg mx-auto space-y-5">
        <div>
          <h1 class="page-title">Mot de passe</h1>
          <p class="page-subtitle">Modifier le mot de passe de votre compte</p>
        </div>
        <div class="card p-6">
          <ng-container *ngTemplateOutlet="formulaire; context: { forced: false }"/>
        </div>
      </div>
    }

    <!-- Formulaire réutilisable -->
    <ng-template #formulaire let-forced="forced">
      <form [formGroup]="form" (ngSubmit)="soumettre()" class="space-y-5">
        <div>
          <label class="form-label">
            {{ forced ? 'Mot de passe temporaire (reçu par email)' : 'Mot de passe actuel' }}
          </label>
          <input formControlName="ancienMotDePasse" type="password" class="form-input"
                 [placeholder]="forced ? 'Mot de passe temporaire' : 'Mot de passe actuel'"/>
          @if (form.get('ancienMotDePasse')?.invalid && form.get('ancienMotDePasse')?.touched) {
            <p class="form-error">Champ obligatoire</p>
          }
        </div>

        <div>
          <label class="form-label">Nouveau mot de passe</label>
          <input formControlName="nouveauMotDePasse" type="password" class="form-input"
                 placeholder="Minimum 8 caractères"/>
          @if (form.get('nouveauMotDePasse')?.hasError('minlength') && form.get('nouveauMotDePasse')?.touched) {
            <p class="form-error">Minimum 8 caractères</p>
          }
        </div>

        <div>
          <label class="form-label">Confirmer le nouveau mot de passe</label>
          <input formControlName="confirmer" type="password" class="form-input"
                 placeholder="Répéter le nouveau mot de passe"/>
          @if (form.hasError('mismatch') && form.get('confirmer')?.touched) {
            <p class="form-error">Les mots de passe ne correspondent pas</p>
          }
        </div>

        @if (erreur()) {
          <div class="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
            {{ erreur() }}
          </div>
        }

        <div class="flex items-center gap-3 pt-1">
          @if (!forced) {
            <button type="button" (click)="retour()" class="btn-outline">Annuler</button>
          }
          <button type="submit" [disabled]="saving()"
                  class="btn-primary flex-1 justify-center">
            @if (saving()) {
              <svg class="animate-spin w-4 h-4 mr-2 inline" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Enregistrement…
            } @else {
              {{ forced ? 'Définir mon mot de passe' : 'Changer le mot de passe' }}
            }
          </button>
        </div>
      </form>
    </ng-template>
  `,
})
export class ChangerMotDePasseComponent {
  private fb     = inject(FormBuilder);
  private api    = inject(ApiService);
  private router = inject(Router);
  private toast  = inject(ToastService);
  readonly auth  = inject(AuthService);

  saving = signal(false);
  erreur = signal<string | null>(null);

  form = this.fb.group(
    {
      ancienMotDePasse:  ['', Validators.required],
      nouveauMotDePasse: ['', [Validators.required, Validators.minLength(8)]],
      confirmer:         ['', Validators.required],
    },
    { validators: (g) => {
        const a = g.get('nouveauMotDePasse')?.value;
        const b = g.get('confirmer')?.value;
        return a && b && a !== b ? { mismatch: true } : null;
      }
    }
  );

  retour() { this.router.navigate(['/dashboard']); }

  soumettre() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { ancienMotDePasse, nouveauMotDePasse } = this.form.value;
    this.saving.set(true);
    this.erreur.set(null);
    this.api.changePassword({ ancienMotDePasse, nouveauMotDePasse }).subscribe({
      next: (res) => {
        this.auth.updateTokens(res.token, res.refreshToken);
        this.saving.set(false);
        this.toast.success('Mot de passe mis à jour. Bienvenue !');
        this.router.navigate(['/dashboard']);
      },
      error: (e: any) => {
        this.saving.set(false);
        this.erreur.set(e?.error?.message ?? 'Mot de passe temporaire incorrect.');
      },
    });
  }
}
