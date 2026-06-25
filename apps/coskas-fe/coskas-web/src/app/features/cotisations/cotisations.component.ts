import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { SearchableSelectComponent, SelectOption } from '../../shared/components/searchable-select.component';
import { Activite, Cotisation, Page, StatutCotisation, ModePaiement } from '../../core/models';

interface PaiementResult {
  checkoutUrl?: string;
  reference?: string;
  statut: string;
}

@Component({
  selector: 'app-cotisations',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ModalComponent, PaginationComponent, LoadingSpinnerComponent, EmptyStateComponent, SearchableSelectComponent],
  template: `
    <div class="animate-fade-in space-y-5">

      <!-- En-tête -->
      <div>
        <h1 class="page-title">Cotisations</h1>
        <p class="page-subtitle">Suivi des cotisations par activité</p>
      </div>

      <!-- Sélecteur d'activité -->
      <div class="card p-4">
        <div class="flex items-center gap-4 flex-wrap">
          <div class="flex-1 min-w-48">
            <label class="form-label mb-1">Activité</label>
            <app-searchable-select
              [options]="activiteOpts()"
              [value]="activiteIdSelectionnee"
              placeholder="— Sélectionnez une activité —"
              (valueChange)="activiteIdSelectionnee = $event; onActiviteChange()">
            </app-searchable-select>
          </div>
          @if (activiteIdSelectionnee != null) {
            <div class="flex-1 min-w-40">
              <label class="form-label mb-1">Filtrer par statut</label>
              <select [ngModel]="filtreStatut()" (ngModelChange)="filtreStatut.set($event)"
                      class="form-input">
                <option value="">Tous les statuts</option>
                @for (s of statuts; track s.value) {
                  <option [value]="s.value">{{ s.label }}</option>
                }
              </select>
            </div>
            <div class="flex-1 min-w-48">
              <label class="form-label mb-1">Rechercher un membre</label>
              <input [ngModel]="recherche()" (ngModelChange)="recherche.set($event)"
                     placeholder="Nom ou téléphone…" class="form-input"/>
            </div>
          }
        </div>
      </div>

      <!-- Stats rapides -->
      @if (activiteIdSelectionnee && cotisations().length > 0) {
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          @for (s of statsRapides(); track s.label) {
            <div class="stat-card" [ngClass]="s.accent">
              <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted pt-2">{{ s.label }}</p>
              <p class="font-display font-bold leading-none mt-1" [ngClass]="s.valueClass">{{ s.value }}</p>
              <div class="mt-auto pt-3">
                <span class="inline-block w-4 h-[2px] rounded-full" [ngClass]="s.line"></span>
              </div>
            </div>
          }
        </div>
      }

      <!-- Table -->
      @if (activiteIdSelectionnee == null) {
        <div class="card flex flex-col items-center justify-center py-14 text-center">
          <div class="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mb-3">
            <svg class="w-7 h-7 text-coskas-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
          </div>
          <p class="text-coskas-dark font-medium">Sélectionnez une activité</p>
          <p class="text-coskas-muted text-sm mt-1">Les cotisations s'afficheront ici.</p>
        </div>
      } @else if (cotisationsFiltrees().length === 0) {
        <app-empty-state
          title="Aucune cotisation trouvée"
          subtitle="Générez les cotisations depuis le module Activités."
          iconPath="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
      } @else {
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>Membre</th>
                <th class="hidden md:table-cell">Section</th>
                <th class="text-right">Dû</th>
                <th class="text-right hidden sm:table-cell">Payé</th>
                <th class="text-right">Restant</th>
                <th>Statut</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (c of cotisationsFiltrees(); track c.id) {
                <tr class="hover:bg-gray-50/40 transition-colors">
                  <!-- Membre -->
                  <td>
                    <div class="flex items-center gap-2">
                      <div class="w-7 h-7 rounded-full bg-coskas-dark flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {{ initiales(c.membrePrenom, c.membreNom) }}
                      </div>
                      <div>
                        <p class="text-sm font-medium text-coskas-dark leading-tight">
                          {{ c.membrePrenom }} {{ c.membreNom }}
                        </p>
                        <p class="text-xs text-coskas-muted">{{ c.membreTelephone }}</p>
                      </div>
                    </div>
                  </td>
                  <!-- Section -->
                  <td class="hidden md:table-cell">
                    <span class="text-xs text-coskas-muted">{{ c.membreSectionNom ?? '—' }}</span>
                  </td>
                  <!-- Montants -->
                  <td class="text-right">
                    <span class="text-sm font-medium text-coskas-dark">
                      {{ (c.montantAjuste ?? c.montantDu) | number:'1.0-0' }}
                    </span>
                  </td>
                  <td class="text-right hidden sm:table-cell">
                    <span class="text-sm text-coskas-green font-medium">
                      {{ c.montantPaye | number:'1.0-0' }}
                    </span>
                  </td>
                  <td class="text-right">
                    <span class="text-sm font-bold" [ngClass]="c.montantRestant > 0 ? 'text-red-500' : 'text-coskas-green'">
                      {{ c.montantRestant | number:'1.0-0' }}
                    </span>
                  </td>
                  <!-- Statut -->
                  <td>
                    <span class="text-xs font-medium px-2 py-0.5 rounded-full"
                          [ngClass]="badgeStatut(c.statut)">
                      {{ labelStatut(c.statut) }}
                    </span>
                  </td>
                  <!-- Actions -->
                  <td class="px-4 py-3">
                    <div class="flex items-center justify-end gap-1">
                      <!-- Payer -->
                      @if (c.statut !== 'PAYEE' && c.statut !== 'DISPENSEE') {
                        <button (click)="openPayer(c)" title="Enregistrer un paiement"
                                class="p-1.5 rounded-md text-coskas-muted hover:bg-coskas-dark hover:text-white transition-colors">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
                          </svg>
                        </button>
                      }
                      <!-- Ajuster montant -->
                      @if (c.typeCotisation !== 'FIXE' && c.statut !== 'PAYEE' && c.statut !== 'DISPENSEE') {
                        <button (click)="openAjuster(c)" title="Ajuster le montant"
                                class="p-1.5 rounded-md text-coskas-muted hover:bg-amber-50 hover:text-amber-600 transition-colors">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"/>
                          </svg>
                        </button>
                      }
                      <!-- Dispenser -->
                      @if (canDispense() && c.statut !== 'PAYEE' && c.statut !== 'DISPENSEE') {
                        <button (click)="openDispenser(c)" title="Dispenser de cotisation"
                                class="p-1.5 rounded-md text-coskas-muted hover:bg-gray-100 hover:text-gray-600 transition-colors">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                  d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"/>
                          </svg>
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <app-pagination
          [page]="pageCourante()"
          [totalPages]="totalPages()"
          [totalElements]="totalElements()"
          [pageSize]="pageSize()"
          (pageChange)="changerPage($event)"
          (sizeChange)="changerTaille($event)"/>
      }
    </div>

    <!-- ══ Modal : payer ═══════════════════════════════════════════ -->
    <app-modal [open]="showPayer()" title="Enregistrer un paiement" size="md" (closed)="fermerPayer()">
      @if (cotisationCourante()) {
        <div class="space-y-4">
          <!-- Récap cotisation -->
          <div class="bg-gray-50 border border-gray-100 p-3 text-sm">
            <div class="flex justify-between items-center">
              <span class="text-coskas-muted">Membre</span>
              <span class="font-medium text-coskas-dark">
                {{ cotisationCourante()!.membrePrenom }} {{ cotisationCourante()!.membreNom }}
              </span>
            </div>
            <div class="flex justify-between items-center mt-1">
              <span class="text-coskas-muted">Restant dû</span>
              <span class="font-bold text-red-500">
                {{ cotisationCourante()!.montantRestant | number:'1.0-0' }} FCFA
              </span>
            </div>
          </div>

          <form [formGroup]="formPaiement" (ngSubmit)="soumettrePaiement()" class="space-y-4">
            <!-- Montant -->
            <div>
              <label class="form-label">Montant à payer (FCFA) <span class="text-red-500">*</span></label>
              <input type="number" formControlName="montant" class="form-input"
                     [min]="1" [max]="cotisationCourante()!.montantRestant"/>
              @if (formPaiement.get('montant')?.invalid && formPaiement.get('montant')?.touched) {
                <p class="form-error">Montant invalide</p>
              }
            </div>

            <!-- Mode de paiement -->
            <div>
              <label class="form-label">Mode de paiement <span class="text-red-500">*</span></label>
              <div class="grid grid-cols-2 gap-2">
                @for (mode of modesOpt; track mode.value) {
                  <label class="cursor-pointer">
                    <input type="radio" formControlName="mode" [value]="mode.value" class="sr-only peer"/>
                    <div class="flex items-center gap-2.5 border-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-all
                                border-gray-200 text-coskas-muted
                                peer-checked:border-coskas-green peer-checked:text-coskas-dark peer-checked:bg-coskas-green/5
                                hover:border-coskas-green/40">
                      <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="mode.svgPath"/>
                      </svg>
                      {{ mode.label }}
                    </div>
                  </label>
                }
              </div>
            </div>

            <!-- Référence externe (virement) -->
            @if (formPaiement.get('mode')?.value === 'VIREMENT_BANCAIRE') {
              <div>
                <label class="form-label">Référence du virement</label>
                <input formControlName="referenceExterne" class="form-input"
                       placeholder="Ex: VIR-20250101-XXXX"/>
              </div>
            }

            <!-- Résultat d'un paiement mobile -->
            @if (paiementResult()) {
              <div class="p-4 rounded-lg" [ngClass]="paiementResult()!.checkoutUrl ? 'bg-blue-50 border border-blue-200' : 'bg-green-50 border border-coskas-green/30'">
                @if (paiementResult()!.checkoutUrl) {
                  <p class="text-sm text-blue-700 font-medium mb-2">Rediriger le membre vers :</p>
                  <a [href]="paiementResult()!.checkoutUrl" target="_blank"
                     class="text-sm text-blue-600 underline break-all">
                    {{ paiementResult()!.checkoutUrl }}
                  </a>
                } @else {
                  <p class="text-sm text-coskas-green font-medium">
                    ✓ Virement enregistré — référence : <strong>{{ paiementResult()!.reference }}</strong>
                  </p>
                }
              </div>
            }

            <div class="flex justify-end gap-3 pt-2 border-t border-gray-100">
              <button type="button" (click)="fermerPayer()" class="btn-outline">
                {{ paiementResult() ? 'Fermer' : 'Annuler' }}
              </button>
              @if (!paiementResult()) {
                <button type="submit" [disabled]="saving()" class="btn-primary">
                  @if (saving()) {
                    <svg class="w-4 h-4 mr-2 animate-spin inline" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                    </svg>
                  }
                  Enregistrer
                </button>
              }
            </div>
          </form>
        </div>
      }
    </app-modal>

    <!-- ══ Modal : ajuster ════════════════════════════════════════ -->
    <app-modal [open]="showAjuster()" title="Ajuster le montant" size="sm" (closed)="showAjuster.set(false)">
      @if (cotisationCourante()) {
        <div class="space-y-4">
          <div class="bg-gray-50 border border-gray-100 p-3 text-sm">
            <div class="flex justify-between">
              <span class="text-coskas-muted">Montant actuel</span>
              <span class="font-medium">{{ (cotisationCourante()!.montantAjuste ?? cotisationCourante()!.montantDu) | number:'1.0-0' }} FCFA</span>
            </div>
          </div>
          <form [formGroup]="formAjustement" (ngSubmit)="soumettreAjustement()" class="space-y-4">
            <div>
              <label class="form-label">Nouveau montant (FCFA) <span class="text-red-500">*</span></label>
              <input type="number" formControlName="montantAjuste" class="form-input" min="0"/>
              @if (formAjustement.get('montantAjuste')?.invalid && formAjustement.get('montantAjuste')?.touched) {
                <p class="form-error">Montant requis</p>
              }
            </div>
            <div>
              <label class="form-label">Motif <span class="text-red-500">*</span></label>
              <textarea formControlName="motif" rows="2" class="form-input resize-none"
                        placeholder="Raison de l'ajustement…"></textarea>
              @if (formAjustement.get('motif')?.invalid && formAjustement.get('motif')?.touched) {
                <p class="form-error">Motif requis</p>
              }
            </div>
            <div class="flex justify-end gap-3 pt-2 border-t border-gray-100">
              <button type="button" (click)="showAjuster.set(false)" class="btn-outline">Annuler</button>
              <button type="submit" [disabled]="saving()" class="btn-primary">
                @if (saving()) {
                  <svg class="w-4 h-4 mr-2 animate-spin inline" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                }
                Confirmer l'ajustement
              </button>
            </div>
          </form>
        </div>
      }
    </app-modal>

    <!-- ══ Modal : dispenser ══════════════════════════════════════ -->
    <app-modal [open]="showDispenser()" title="Dispenser de cotisation" size="sm" (closed)="showDispenser.set(false)">
      @if (cotisationCourante()) {
        <div class="space-y-4">
          <p class="text-sm text-coskas-muted">
            Dispenser <strong>{{ cotisationCourante()!.membrePrenom }} {{ cotisationCourante()!.membreNom }}</strong>
            de cette cotisation. Cette action est traçable.
          </p>
          <form [formGroup]="formDispense" (ngSubmit)="soumettreDispense()" class="space-y-4">
            <div>
              <label class="form-label">Motif de la dispense <span class="text-red-500">*</span></label>
              <textarea formControlName="motif" rows="3" class="form-input resize-none"
                        placeholder="Raison de la dispense (difficulté sociale, décision du Khalife, etc.)"></textarea>
              @if (formDispense.get('motif')?.invalid && formDispense.get('motif')?.touched) {
                <p class="form-error">Motif requis</p>
              }
            </div>
            <div class="flex justify-end gap-3 pt-2 border-t border-gray-100">
              <button type="button" (click)="showDispenser.set(false)" class="btn-outline">Annuler</button>
              <button type="submit" [disabled]="saving()"
                      class="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-medium transition-colors">
                @if (saving()) {
                  <svg class="w-4 h-4 mr-2 animate-spin inline" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                }
                Confirmer la dispense
              </button>
            </div>
          </form>
        </div>
      }
    </app-modal>
  `,
})
export class CotisationsComponent implements OnInit, OnDestroy {
  activites    = signal<Activite[]>([]);
  activiteOpts = computed<SelectOption[]>(() =>
    this.activites().map(a => ({
      value: a.id,
      label: a.nom,
      sublabel: a.dateEvenement ? String(new Date(a.dateEvenement).getFullYear()) : undefined,
    }))
  );
  cotisations        = signal<Cotisation[]>([]);
  loading            = signal(false);
  saving             = signal(false);
  pageCourante       = signal(0);
  totalPages         = signal(0);
  totalElements      = signal(0);
  pageSize           = signal(20);

  activiteIdSelectionnee: number | null = null;
  filtreStatut       = signal('');
  recherche          = signal('');

  showPayer          = signal(false);
  showAjuster        = signal(false);
  showDispenser      = signal(false);
  cotisationCourante = signal<Cotisation | null>(null);
  paiementResult     = signal<PaiementResult | null>(null);

  formPaiement!: FormGroup;
  formAjustement!: FormGroup;
  formDispense!: FormGroup;

  private destroy$ = new Subject<void>();

  statuts = [
    { value: 'EN_ATTENTE', label: 'En attente' },
    { value: 'PARTIELLE',  label: 'Partielle' },
    { value: 'EN_RETARD',  label: 'En retard' },
    { value: 'PAYEE',      label: 'Payée' },
    { value: 'DISPENSEE',  label: 'Dispensée' },
  ];

  modesOpt = [
    { value: 'CASH',              label: 'Espèces',      svgPath: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z' },
    { value: 'WAVE',              label: 'Wave',         svgPath: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z' },
    { value: 'ORANGE_MONEY',      label: 'Orange Money', svgPath: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z' },
    { value: 'VIREMENT_BANCAIRE', label: 'Virement',    svgPath: 'M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z' },
  ];

  cotisationsFiltrees = computed(() => {
    let liste = this.cotisations();
    const statut = this.filtreStatut();
    const q      = this.recherche().toLowerCase().trim();
    if (statut) liste = liste.filter(c => c.statut === statut);
    if (q)      liste = liste.filter(c =>
      `${c.membrePrenom ?? ''} ${c.membreNom ?? ''}`.toLowerCase().includes(q) ||
      (c.membreTelephone ?? '').includes(q)
    );
    return liste;
  });

  statsRapides = computed(() => {
    const liste = this.cotisations();
    const payees   = liste.filter(c => c.statut === 'PAYEE').length;
    const retard   = liste.filter(c => c.statut === 'EN_RETARD').length;
    const totalDu  = liste.reduce((s, c) => s + (c.montantAjuste ?? c.montantDu), 0);
    const totalCol = liste.reduce((s, c) => s + (c.montantPaye ?? 0), 0);
    return [
      { label: 'Total membres',     value: `${liste.length}`,                                                  accent: 'stat-card-gray',  valueClass: 'text-2xl text-coskas-dark',  line: 'bg-gray-300'       },
      { label: 'Payées',            value: `${payees} / ${liste.length}`,                                      accent: 'stat-card-green', valueClass: 'text-xl text-coskas-green',   line: 'bg-coskas-green'   },
      { label: 'En retard',         value: `${retard}`,                                                        accent: retard > 0 ? 'stat-card-red' : 'stat-card-gray', valueClass: retard > 0 ? 'text-2xl text-red-500' : 'text-2xl text-coskas-dark', line: retard > 0 ? 'bg-red-400' : 'bg-gray-300' },
      { label: 'Taux recouvrement', value: liste.length ? `${Math.round(payees / liste.length * 100)}%` : '—', accent: 'stat-card-amber', valueClass: 'text-2xl text-amber-600',    line: 'bg-amber-400'      },
    ];
  });

  canDispense = computed(() => this.auth.hasRole('ADMIN', 'TRESORIER'));

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private toast: ToastService,
    private route: ActivatedRoute,
    private fb: FormBuilder,
  ) {}

  ngOnInit() {
    this.initForms();
    this.api.getActivites(0, 100).subscribe(p => this.activites.set(p.content));

    this.route.queryParams.pipe(takeUntil(this.destroy$)).subscribe(params => {
      if (params['activiteId']) {
        this.activiteIdSelectionnee = Number(params['activiteId']);
        this.chargerCotisations();
      }
    });
  }

  ngOnDestroy() { this.destroy$.next(); this.destroy$.complete(); }

  initForms() {
    this.formPaiement = this.fb.group({
      montant: [null, [Validators.required, Validators.min(1)]],
      mode:    ['CASH', Validators.required],
      referenceExterne: [''],
    });
    this.formAjustement = this.fb.group({
      montantAjuste: [null, Validators.required],
      motif:         ['', Validators.required],
    });
    this.formDispense = this.fb.group({
      motif: ['', Validators.required],
    });
  }

  onActiviteChange() {
    if (this.activiteIdSelectionnee != null) {
      this.pageCourante.set(0);
      this.chargerCotisations();
    } else {
      this.cotisations.set([]);
    }
  }

  chargerCotisations() {
    if (this.activiteIdSelectionnee == null) return;
    this.loading.set(true);
    this.api.getCotisationsActivite(this.activiteIdSelectionnee, this.pageCourante(), this.pageSize()).subscribe({
      next: (p: Page<Cotisation>) => {
        this.cotisations.set(p.content);
        this.totalPages.set(p.totalPages);
        this.totalElements.set(p.totalElements);
        this.loading.set(false);
      },
      error: () => { this.toast.error('Erreur chargement cotisations.'); this.loading.set(false); },
    });
  }

  filtrerLocal() {}

  resetFiltres() { this.filtreStatut.set(''); this.recherche.set(''); }

  changerPage(p: number)   { this.pageCourante.set(p); this.chargerCotisations(); }
  changerTaille(s: number) { this.pageSize.set(s); this.pageCourante.set(0); this.chargerCotisations(); }

  // ── Paiement ─────────────────────────────────────────────────────
  openPayer(c: Cotisation) {
    this.cotisationCourante.set(c);
    this.paiementResult.set(null);
    this.formPaiement.reset({ montant: c.montantRestant, mode: 'CASH' });
    this.showPayer.set(true);
  }

  fermerPayer() {
    this.showPayer.set(false);
    if (this.paiementResult()) this.chargerCotisations();
    this.paiementResult.set(null);
  }

  soumettrePaiement() {
    if (this.formPaiement.invalid) { this.formPaiement.markAllAsTouched(); return; }
    const c = this.cotisationCourante()!;
    this.saving.set(true);
    this.api.initierPaiement({
      cotisationId: c.id,
      montant: this.formPaiement.value.montant,
      mode: this.formPaiement.value.mode,
      referenceExterne: this.formPaiement.value.referenceExterne || undefined,
    }).subscribe({
      next: (r: any) => {
        this.saving.set(false);
        if (r?.checkoutUrl) {
          this.paiementResult.set({ checkoutUrl: r.checkoutUrl, statut: 'EN_COURS' });
        } else if (r?.reference) {
          this.paiementResult.set({ reference: r.reference, statut: 'EN_ATTENTE_CONFIRMATION' });
          this.toast.info('Virement enregistré — en attente de confirmation.');
        } else {
          this.toast.success('Paiement enregistré avec succès.');
          this.showPayer.set(false);
          this.chargerCotisations();
        }
      },
      error: (e: any) => {
        this.saving.set(false);
        this.toast.error(e?.error?.message ?? 'Erreur lors du paiement.');
      },
    });
  }

  // ── Ajustement ───────────────────────────────────────────────────
  openAjuster(c: Cotisation) {
    this.cotisationCourante.set(c);
    this.formAjustement.reset({ montantAjuste: c.montantAjuste ?? c.montantDu });
    this.showAjuster.set(true);
  }

  soumettreAjustement() {
    if (this.formAjustement.invalid) { this.formAjustement.markAllAsTouched(); return; }
    const c = this.cotisationCourante()!;
    this.saving.set(true);
    this.api.ajusterCotisation(c.id, this.formAjustement.value).subscribe({
      next: () => {
        this.saving.set(false);
        this.showAjuster.set(false);
        this.toast.success('Montant ajusté.');
        this.chargerCotisations();
      },
      error: (e: any) => { this.saving.set(false); this.toast.error(e?.error?.message ?? 'Erreur.'); },
    });
  }

  // ── Dispense ─────────────────────────────────────────────────────
  openDispenser(c: Cotisation) {
    this.cotisationCourante.set(c);
    this.formDispense.reset();
    this.showDispenser.set(true);
  }

  soumettreDispense() {
    if (this.formDispense.invalid) { this.formDispense.markAllAsTouched(); return; }
    const c = this.cotisationCourante()!;
    this.saving.set(true);
    this.api.dispenserCotisation(c.id, this.formDispense.value).subscribe({
      next: () => {
        this.saving.set(false);
        this.showDispenser.set(false);
        this.toast.success('Membre dispensé.');
        this.chargerCotisations();
      },
      error: (e: any) => { this.saving.set(false); this.toast.error(e?.error?.message ?? 'Erreur.'); },
    });
  }

  // ── Utilitaires ──────────────────────────────────────────────────
  initiales(prenom: string | undefined, nom: string | undefined) {
    return `${prenom?.[0] ?? ''}${nom?.[0] ?? ''}`.toUpperCase();
  }

  badgeStatut(s: StatutCotisation) {
    return {
      EN_ATTENTE: 'bg-blue-100 text-blue-700',
      PARTIELLE:  'bg-amber-100 text-amber-700',
      EN_RETARD:  'bg-red-100 text-red-600',
      PAYEE:      'bg-green-100 text-coskas-green',
      DISPENSEE:  'bg-gray-100 text-gray-500',
    }[s] ?? 'bg-gray-100 text-gray-500';
  }

  labelStatut(s: StatutCotisation) {
    return {
      EN_ATTENTE: 'En attente',
      PARTIELLE:  'Partielle',
      EN_RETARD:  'En retard',
      PAYEE:      '✓ Payée',
      DISPENSEE:  'Dispensée',
    }[s] ?? s;
  }
}
