import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../shared/services/toast.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { SearchableSelectComponent, SelectOption } from '../../shared/components/searchable-select.component';
import { Activite, Depense, CategorieDepense } from '../../core/models';

interface DepenseSummary {
  activiteId: number;
  nomActivite: string;
  totalDepenses: number;
  totalCotisationsCollectees: number;
  solde: number;
  parCategorie: Record<string, number>;
}

@Component({
  selector: 'app-depenses',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ModalComponent, SearchableSelectComponent],
  template: `
    <div class="animate-fade-in space-y-5">

      <!-- En-tête -->
      <div>
        <h1 class="page-title">Dépenses</h1>
        <p class="page-subtitle">Traçabilité des dépenses par activité</p>
      </div>

      <!-- Sélecteur d'activité -->
      <div class="card p-4">
        <div class="flex items-end gap-4 flex-wrap">
          <div class="flex-1 min-w-52">
            <label class="form-label mb-1">Activité</label>
            <app-searchable-select
              [options]="activiteOpts()"
              [value]="activiteIdSelect"
              placeholder="— Sélectionnez une activité —"
              (valueChange)="activiteIdSelect = $event; onActiviteChange()">
            </app-searchable-select>
          </div>
          @if (activiteIdSelect != null) {
            <button (click)="openCreate()" class="btn-primary shrink-0">
              <svg class="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
              </svg>
              Nouvelle dépense
            </button>
          }
        </div>
      </div>

      <!-- Bilan financier -->
      @if (summary()) {
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="stat-card stat-card-green">
            <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted pt-2">Total collecté</p>
            <p class="font-display font-bold text-coskas-green leading-none mt-1">
              <span class="text-2xl">{{ summary()!.totalCotisationsCollectees | number:'1.0-0' }}</span>
              <span class="text-xs font-body font-normal text-coskas-muted ml-1">FCFA</span>
            </p>
            <div class="mt-auto pt-3">
              <span class="inline-block w-4 h-[2px] bg-coskas-green rounded-full"></span>
            </div>
          </div>
          <div class="stat-card stat-card-red">
            <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted pt-2">Total dépenses</p>
            <p class="font-display font-bold text-red-500 leading-none mt-1">
              <span class="text-2xl">{{ summary()!.totalDepenses | number:'1.0-0' }}</span>
              <span class="text-xs font-body font-normal text-coskas-muted ml-1">FCFA</span>
            </p>
            <div class="mt-auto pt-3">
              <span class="inline-block w-4 h-[2px] bg-red-400 rounded-full"></span>
            </div>
          </div>
          <div class="stat-card" [ngClass]="summary()!.solde >= 0 ? 'stat-card-green' : 'stat-card-red'">
            <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted pt-2">Solde net</p>
            <p class="font-display font-bold leading-none mt-1"
               [ngClass]="summary()!.solde >= 0 ? 'text-coskas-green' : 'text-red-500'">
              <span class="text-2xl">{{ summary()!.solde | number:'1.0-0' }}</span>
              <span class="text-xs font-body font-normal text-coskas-muted ml-1">FCFA</span>
            </p>
            <div class="mt-auto pt-3">
              <span class="inline-block w-4 h-[2px] rounded-full"
                    [class]="summary()!.solde >= 0 ? 'bg-coskas-green' : 'bg-red-400'"></span>
            </div>
          </div>
        </div>

        <!-- Répartition par catégorie -->
        @if (categoriesData().length > 0) {
          <div class="card p-5">
            <h3 class="text-sm font-semibold text-coskas-dark mb-4">Répartition par catégorie</h3>
            <div class="space-y-2.5">
              @for (cat of categoriesData(); track cat.label) {
                <div>
                  <div class="flex justify-between text-xs mb-1">
                    <span class="text-coskas-muted">{{ cat.label }}</span>
                    <span class="font-semibold text-coskas-dark">{{ cat.montant | number:'1.0-0' }} FCFA</span>
                  </div>
                  <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div class="h-full rounded-full transition-all duration-500"
                         [ngClass]="cat.color"
                         [style.width.%]="cat.pct">
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>
        }
      }

      <!-- Table dépenses -->
      @if (activiteIdSelect == null) {
        <div class="card flex flex-col items-center justify-center py-14 text-center">
          <div class="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mb-3">
            <svg class="w-7 h-7 text-coskas-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                    d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
          </div>
          <p class="text-coskas-dark font-medium">Sélectionnez une activité</p>
          <p class="text-coskas-muted text-sm mt-1">Les dépenses s'afficheront ici.</p>
        </div>
      } @else if (loading()) {
        <div class="flex justify-center py-12">
          <div class="w-8 h-8 border-[3px] border-coskas-green border-t-transparent rounded-full animate-spin"></div>
        </div>
      } @else if (depenses().length === 0) {
        <div class="card flex flex-col items-center justify-center py-12 text-center">
          <p class="text-coskas-dark font-medium">Aucune dépense enregistrée</p>
          <p class="text-coskas-muted text-sm mt-1">Commencez par ajouter une dépense.</p>
          <button (click)="openCreate()" class="btn-primary mt-4 text-sm">Ajouter une dépense</button>
        </div>
      } @else {
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Libellé</th>
                <th>Catégorie</th>
                <th class="text-right">Montant</th>
                <th class="hidden md:table-cell">Payé par</th>
                <th>Statut</th>
                <th>Justificatif</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (d of depenses(); track d.id) {
                <tr class="hover:bg-gray-50/40 transition-colors">
                  <td class="whitespace-nowrap text-sm">{{ d.dateDepense | date:'dd/MM/yyyy' }}</td>
                  <td>
                    <p class="text-sm font-medium text-coskas-dark">{{ d.libelle }}</p>
                    @if (d.notes) {
                      <p class="text-xs text-coskas-muted truncate max-w-40">{{ d.notes }}</p>
                    }
                  </td>
                  <td>
                    <span class="text-xs px-2 py-0.5 rounded-full font-medium"
                          [ngClass]="badgeCategorie(d.categorie)">
                      {{ labelCategorie(d.categorie) }}
                    </span>
                  </td>
                  <td class="text-right font-bold text-coskas-dark">
                    {{ d.montant | number:'1.0-0' }}
                    <span class="text-xs font-normal text-coskas-muted ml-0.5">FCFA</span>
                  </td>
                  <td class="hidden md:table-cell text-xs text-coskas-muted">{{ d.payePar ?? '—' }}</td>
                  <td>
                    @if (d.rembourse) {
                      <span class="text-xs px-2 py-0.5 rounded-full bg-green-100 text-coskas-green font-medium">
                        Remboursé
                      </span>
                    } @else {
                      <span class="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">
                        En attente
                      </span>
                    }
                  </td>
                  <td>
                    @if (d.justificatifNomOriginal) {
                      <a [href]="api.getJustificatifUrl(d.id)" target="_blank"
                         class="flex items-center gap-1 text-xs text-coskas-green hover:underline">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/>
                        </svg>
                        {{ d.justificatifNomOriginal | slice:0:20 }}
                      </a>
                    } @else {
                      <label class="text-xs text-coskas-muted cursor-pointer hover:text-coskas-green flex items-center gap-1">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/>
                        </svg>
                        Joindre
                        <input type="file" class="sr-only" accept=".pdf,.jpg,.jpeg,.png,.webp"
                               (change)="uploadJustificatif(d, $event)"/>
                      </label>
                    }
                  </td>
                  <td>
                    <div class="flex items-center justify-end gap-1">
                      <!-- Rembourser -->
                      @if (!d.rembourse) {
                        <button (click)="marquerRembourse(d)" title="Marquer comme remboursé"
                                class="p-1.5 rounded-md text-coskas-muted hover:bg-coskas-green/10 hover:text-coskas-green transition-colors">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                          </svg>
                        </button>
                      }
                      <!-- Modifier -->
                      <button (click)="openEdit(d)" title="Modifier"
                              class="p-1.5 rounded-md text-coskas-muted hover:bg-coskas-green/10 hover:text-coskas-green transition-colors">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                        </svg>
                      </button>
                      <!-- Supprimer -->
                      <button (click)="supprimer(d)" title="Supprimer"
                              class="p-1.5 rounded-md text-coskas-muted hover:bg-red-50 hover:text-red-500 transition-colors">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
            <tfoot>
              <tr>
                <td colspan="3" class="text-right text-xs font-semibold text-coskas-muted uppercase tracking-wide">Total</td>
                <td class="text-right font-bold text-coskas-dark">
                  {{ totalDepenses() | number:'1.0-0' }} FCFA
                </td>
                <td colspan="4"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      }
    </div>

    <!-- ══ Modal : créer / modifier dépense ═══════════════════════ -->
    <app-modal [open]="showForm()" [title]="editTarget() ? 'Modifier la dépense' : 'Nouvelle dépense'"
               size="md" (closed)="showForm.set(false)">
      <form [formGroup]="form" (ngSubmit)="soumettre()" class="space-y-4">

        <div class="grid grid-cols-2 gap-4">
          <div class="col-span-2">
            <label class="form-label">Libellé <span class="text-red-500">*</span></label>
            <input formControlName="libelle" class="form-input" placeholder="Ex : Location bâche 50m²"/>
            @if (fieldError('libelle')) { <p class="form-error">Champ requis</p> }
          </div>

          <div>
            <label class="form-label">Catégorie <span class="text-red-500">*</span></label>
            <select formControlName="categorie" class="form-input">
              @for (c of categories; track c.value) {
                <option [value]="c.value">{{ c.label }}</option>
              }
            </select>
          </div>

          <div>
            <label class="form-label">Montant (FCFA) <span class="text-red-500">*</span></label>
            <input type="number" formControlName="montant" class="form-input" min="0" step="500"/>
            @if (fieldError('montant')) { <p class="form-error">Montant requis</p> }
          </div>

          <div>
            <label class="form-label">Date de la dépense <span class="text-red-500">*</span></label>
            <input type="date" formControlName="dateDepense" class="form-input"/>
            @if (fieldError('dateDepense')) { <p class="form-error">Date requise</p> }
          </div>

          <div>
            <label class="form-label">Payé par</label>
            <input formControlName="payePar" class="form-input" placeholder="Nom ou poste"/>
          </div>

          <div class="col-span-2">
            <label class="form-label">Référence justificatif</label>
            <input formControlName="referenceJustificatif" class="form-input"
                   placeholder="N° facture, reçu, bon de commande…"/>
          </div>

          <div class="col-span-2">
            <label class="form-label">Notes</label>
            <textarea formControlName="notes" rows="2" class="form-input resize-none"
                      placeholder="Détails supplémentaires…"></textarea>
          </div>

          <div class="col-span-2 flex items-center gap-2">
            <input type="checkbox" formControlName="rembourse" id="rembourse"
                   class="w-4 h-4 rounded accent-coskas-green"/>
            <label for="rembourse" class="text-sm text-coskas-dark cursor-pointer">
              Dépense déjà remboursée
            </label>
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
export class DepensesComponent implements OnInit {
  activites    = signal<Activite[]>([]);
  activiteOpts = computed<SelectOption[]>(() =>
    this.activites().map(a => ({
      value: a.id,
      label: a.nom,
      sublabel: a.dateEvenement ? String(new Date(a.dateEvenement).getFullYear()) : undefined,
    }))
  );
  depenses    = signal<Depense[]>([]);
  summary     = signal<DepenseSummary | null>(null);
  loading     = signal(false);
  saving      = signal(false);

  activiteIdSelect: number | null = null;
  showForm    = signal(false);
  editTarget  = signal<Depense | null>(null);
  form!: FormGroup;

  categories = [
    { value: 'LOCATION',       label: 'Location' },
    { value: 'ACHAT_MATERIEL', label: 'Achat matériel' },
    { value: 'RESTAURATION',   label: 'Restauration' },
    { value: 'TRANSPORT',      label: 'Transport' },
    { value: 'SERVICE',        label: 'Service' },
    { value: 'COMMUNICATION',  label: 'Communication' },
    { value: 'AUTRE',          label: 'Autre' },
  ];

  catColors: Record<string, string> = {
    LOCATION:       'bg-blue-500',
    ACHAT_MATERIEL: 'bg-coskas-green',
    RESTAURATION:   'bg-amber-500',
    TRANSPORT:      'bg-purple-500',
    SERVICE:        'bg-teal-500',
    COMMUNICATION:  'bg-pink-500',
    AUTRE:          'bg-gray-400',
  };

  totalDepenses = computed(() =>
    this.depenses().reduce((s, d) => s + d.montant, 0)
  );

  categoriesData = computed(() => {
    const total = this.totalDepenses();
    if (!total) return [];
    const groupe: Record<string, number> = {};
    this.depenses().forEach(d => {
      groupe[d.categorie] = (groupe[d.categorie] ?? 0) + d.montant;
    });
    return Object.entries(groupe)
      .sort(([, a], [, b]) => b - a)
      .map(([cat, montant]) => ({
        label:  this.labelCategorie(cat as CategorieDepense),
        montant,
        pct:    Math.round(montant / total * 100),
        color:  this.catColors[cat] ?? 'bg-gray-400',
      }));
  });

  constructor(
    readonly api: ApiService,
    private toast: ToastService,
    private fb: FormBuilder,
  ) {}

  ngOnInit() {
    this.initForm();
    this.api.getActivites(0, 100).subscribe(p => this.activites.set(p.content));
  }

  initForm(d?: Depense) {
    this.form = this.fb.group({
      libelle:              [d?.libelle ?? '',              Validators.required],
      categorie:            [d?.categorie ?? 'LOCATION'],
      montant:              [d?.montant ?? null,            Validators.required],
      dateDepense:          [d?.dateDepense?.slice(0, 10) ?? new Date().toISOString().slice(0, 10), Validators.required],
      payePar:              [d?.payePar ?? ''],
      referenceJustificatif:[d?.referenceJustificatif ?? ''],
      notes:                [d?.notes ?? ''],
      rembourse:            [d?.rembourse ?? false],
    });
  }

  onActiviteChange() {
    if (this.activiteIdSelect != null) {
      this.charger();
    } else {
      this.depenses.set([]);
      this.summary.set(null);
    }
  }

  charger() {
    const id = this.activiteIdSelect!;
    this.loading.set(true);
    this.api.getDepenses(id).subscribe({
      next: d => { this.depenses.set(d); this.loading.set(false); },
      error: () => { this.toast.error('Erreur chargement dépenses.'); this.loading.set(false); },
    });
    this.api.getDepenseSummary(id).subscribe({
      next: s => this.summary.set(s),
      error: () => {},
    });
  }

  openCreate() {
    this.editTarget.set(null);
    this.initForm();
    this.showForm.set(true);
  }

  openEdit(d: Depense) {
    this.editTarget.set(d);
    this.initForm(d);
    this.showForm.set(true);
  }

  soumettre() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const body = this.form.value;
    const id = this.activiteIdSelect!;
    const req = this.editTarget()
      ? this.api.updateDepense(this.editTarget()!.id, body)
      : this.api.createDepense(id, body);

    req.subscribe({
      next: () => {
        this.saving.set(false);
        this.showForm.set(false);
        this.toast.success(this.editTarget() ? 'Dépense mise à jour.' : 'Dépense créée.');
        this.charger();
      },
      error: () => { this.saving.set(false); this.toast.error('Erreur lors de l\'enregistrement.'); },
    });
  }

  marquerRembourse(d: Depense) {
    this.api.marquerRemboursee(d.id).subscribe({
      next: () => { this.toast.success('Marquée comme remboursée.'); this.charger(); },
      error: () => this.toast.error('Erreur.'),
    });
  }

  supprimer(d: Depense) {
    if (!confirm(`Supprimer la dépense "${d.libelle}" ?`)) return;
    this.api.deleteDepense(d.id).subscribe({
      next: () => { this.toast.success('Dépense supprimée.'); this.charger(); },
      error: () => this.toast.error('Erreur lors de la suppression.'),
    });
  }

  uploadJustificatif(d: Depense, event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.api.uploadJustificatif(d.id, file).subscribe({
      next: () => { this.toast.success('Justificatif joint.'); this.charger(); },
      error: (e: any) => this.toast.error(e?.error?.message ?? 'Fichier invalide (max 10 Mo, PDF/image).'),
    });
  }

  fieldError(f: string) {
    const c = this.form.get(f);
    return c?.invalid && (c.dirty || c.touched);
  }

  labelCategorie(c: CategorieDepense | string) {
    return this.categories.find(x => x.value === c)?.label ?? c;
  }

  badgeCategorie(c: CategorieDepense) {
    const map: Record<string, string> = {
      LOCATION:       'bg-blue-100 text-blue-700',
      ACHAT_MATERIEL: 'bg-coskas-green/10 text-coskas-green',
      RESTAURATION:   'bg-amber-100 text-amber-700',
      TRANSPORT:      'bg-purple-100 text-purple-700',
      SERVICE:        'bg-teal-100 text-teal-700',
      COMMUNICATION:  'bg-pink-100 text-pink-700',
      AUTRE:          'bg-gray-100 text-gray-600',
    };
    return map[c] ?? 'bg-gray-100 text-gray-600';
  }
}
