import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../shared/services/toast.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { TypeActivite, TypeCotisation } from '../../core/models';

@Component({
  selector: 'app-types-activite',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ModalComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="animate-fade-in space-y-5">

      <!-- En-tête -->
      <div class="flex items-start justify-between gap-4">
        <div>
          <h1 class="page-title">Types d'activité</h1>
          <p class="page-subtitle">Modèles de cotisation réutilisables (Gamou, Ziar, Hadara…)</p>
        </div>
        <button (click)="openCreate()" class="btn-primary shrink-0">
          <svg class="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          Nouveau type
        </button>
      </div>

      <!-- Table -->
      @if (types().length === 0) {
        <app-empty-state
          title="Aucun type d'activité configuré"
          subtitle="Créez vos premiers types (Gamou, Ziar, Hadara…) avant de pouvoir créer des activités."
          iconPath="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z">
          <button (click)="openCreate()" class="btn-primary mt-4">Créer le premier type</button>
        </app-empty-state>
      } @else {
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Libellé</th>
                <th>Type cotisation</th>
                <th class="text-right">Montant défaut</th>
                <th class="hidden md:table-cell">Description</th>
                <th class="text-center">Statut</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (t of types(); track t.id) {
                <tr class="hover:bg-gray-50/40 transition-colors"
                    [ngClass]="{ 'opacity-50': !t.actif }">
                  <td>
                    <span class="font-mono text-xs bg-gray-100 text-coskas-dark px-2 py-0.5 rounded">
                      {{ t.code }}
                    </span>
                  </td>
                  <td class="font-medium text-coskas-dark">{{ t.libelle }}</td>
                  <td>
                    <span class="text-xs font-medium px-2.5 py-0.5 rounded-full"
                          [ngClass]="badgeCotisation(t.typeCotisationDefaut)">
                      {{ t.typeCotisationDefaut }}
                    </span>
                  </td>
                  <td class="text-right font-bold text-coskas-dark">
                    {{ t.montantDefaut | number:'1.0-0' }}
                    <span class="text-xs font-normal text-coskas-muted ml-0.5">FCFA</span>
                  </td>
                  <td class="hidden md:table-cell">
                    <span class="text-xs text-coskas-muted line-clamp-1">{{ t.description ?? '—' }}</span>
                  </td>
                  <td class="text-center">
                    <button (click)="toggleActif(t)"
                            class="text-xs font-medium px-2.5 py-0.5 rounded-full transition-colors"
                            [ngClass]="t.actif
                              ? 'bg-green-100 text-coskas-green hover:bg-red-50 hover:text-red-600'
                              : 'bg-gray-100 text-gray-500 hover:bg-green-50 hover:text-coskas-green'">
                      {{ t.actif ? 'Actif' : 'Inactif' }}
                    </button>
                  </td>
                  <td>
                    <div class="flex justify-end gap-1">
                      <button (click)="openEdit(t)"
                              class="p-1.5 rounded-lg border border-gray-200 text-coskas-muted
                                     hover:border-coskas-green hover:text-coskas-green transition-colors">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>

    <!-- ══ Modal : créer / modifier ═══════════════════════════════ -->
    <app-modal [open]="showForm()" [title]="modalTitle()"
               size="md" (closed)="showForm.set(false)">
      <form [formGroup]="form" (ngSubmit)="soumettre()" class="space-y-4">

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="form-label">Code <span class="text-red-500">*</span></label>
            <input formControlName="code" class="form-input font-mono uppercase"
                   placeholder="Ex : GAMOU"/>
            @if (fieldError('code')) { <p class="form-error">Champ requis</p> }
          </div>
          <div>
            <label class="form-label">Libellé <span class="text-red-500">*</span></label>
            <input formControlName="libelle" class="form-input" placeholder="Ex : Gamou annuel"/>
            @if (fieldError('libelle')) { <p class="form-error">Champ requis</p> }
          </div>

          <div>
            <label class="form-label">Type cotisation par défaut <span class="text-red-500">*</span></label>
            <select formControlName="typeCotisationDefaut" class="form-input">
              <option value="FIXE">FIXE — montant imposé</option>
              <option value="VARIABLE">VARIABLE — ajustable</option>
              <option value="LIBRE">LIBRE — choix du membre</option>
            </select>
          </div>
          <div>
            <label class="form-label">Montant par défaut (FCFA)</label>
            <input type="number" formControlName="montantDefaut" class="form-input" min="0" step="500"/>
          </div>

          <div class="col-span-2">
            <label class="form-label">Description</label>
            <textarea formControlName="description" rows="2" class="form-input resize-none"
                      placeholder="Description optionnelle du type d'activité…"></textarea>
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-3 border-t border-gray-100">
          <button type="button" (click)="showForm.set(false)" class="btn-outline">Annuler</button>
          <button type="submit" [disabled]="saving()" class="btn-primary">
            @if (saving()) {
              <svg class="w-4 h-4 mr-2 animate-spin inline" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
            }
            {{ editTarget() ? 'Enregistrer' : 'Créer' }}
          </button>
        </div>
      </form>
    </app-modal>
  `,
})
export class TypesActiviteComponent implements OnInit {
  types       = signal<TypeActivite[]>([]);
  loading     = signal(true);
  saving      = signal(false);
  showForm    = signal(false);
  editTarget  = signal<TypeActivite | null>(null);
  form!: FormGroup;

  modalTitle = computed(() =>
    this.editTarget() ? "Modifier le type" : "Nouveau type d'activité"
  );

  constructor(
    private api: ApiService,
    private toast: ToastService,
    private fb: FormBuilder,
  ) {}

  ngOnInit() { this.initForm(); this.charger(); }

  charger() {
    this.loading.set(true);
    this.api.getTypesActiviteAll().subscribe({
      next: t => { this.types.set(t); this.loading.set(false); },
      error: () => { this.toast.error('Erreur chargement.'); this.loading.set(false); },
    });
  }

  initForm(t?: TypeActivite) {
    this.form = this.fb.group({
      code:                 [t?.code ?? '',         Validators.required],
      libelle:              [t?.libelle ?? '',       Validators.required],
      typeCotisationDefaut: [t?.typeCotisationDefaut ?? 'FIXE'],
      montantDefaut:        [t?.montantDefaut ?? 0],
      description:          [t?.description ?? ''],
    });
  }

  openCreate()    { this.editTarget.set(null);  this.initForm();  this.showForm.set(true); }
  openEdit(t: TypeActivite) { this.editTarget.set(t); this.initForm(t); this.showForm.set(true); }

  soumettre() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const et = this.editTarget();
    const req = et
      ? this.api.updateTypeActivite(et.id, this.form.value)
      : this.api.createTypeActivite(this.form.value);
    req.subscribe({
      next: () => { this.saving.set(false); this.showForm.set(false); this.toast.success(et ? 'Type mis à jour.' : 'Type créé.'); this.charger(); },
      error: () => { this.saving.set(false); this.toast.error('Erreur lors de l\'enregistrement.'); },
    });
  }

  toggleActif(t: TypeActivite) {
    this.api.toggleTypeActivite(t.id).subscribe({
      next: () => this.charger(),
      error: () => this.toast.error('Erreur.'),
    });
  }

  fieldError(f: string) { const c = this.form.get(f); return c?.invalid && (c.dirty || c.touched); }

  badgeCotisation(t: TypeCotisation) {
    return { FIXE: 'bg-coskas-green/10 text-coskas-green', VARIABLE: 'bg-amber-100 text-amber-700', LIBRE: 'bg-gray-100 text-gray-500' }[t];
  }
}
