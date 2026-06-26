import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { Activite, Paiement, StatutPaiement, ModePaiement } from '../../core/models';

@Component({
  selector: 'app-paiements',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ModalComponent, PaginationComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="animate-fade-in space-y-6">

      <!-- En-tête -->
      <div class="flex items-start justify-between gap-4">
        <div>
          <h1 class="page-title">Paiements</h1>
          <p class="page-subtitle">Historique et suivi des paiements COSKAS</p>
        </div>
        <a routerLink="/cotisations" class="btn-primary shrink-0 text-sm">
          <svg class="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          Nouveau paiement
        </a>
      </div>

      <!-- KPIs -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
        @for (kpi of kpis(); track kpi.label) {
          <div class="stat-card" [ngClass]="kpi.accent">
            <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted pt-2">
              {{ kpi.label }}
            </p>
            <p class="font-display font-bold text-coskas-dark leading-none mt-1"
               [ngClass]="kpi.valueClass">{{ kpi.value }}</p>
            <div class="mt-auto pt-3">
              <span class="inline-block w-4 h-[2px] rounded-full" [ngClass]="kpi.line"></span>
            </div>
          </div>
        }
      </div>

      <!-- Virements en attente -->
      @if (virementsEnAttente().length > 0) {
        <div class="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <h3 class="text-sm font-semibold text-amber-800 mb-3 flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
            </svg>
            {{ virementsEnAttente().length }} virement(s) en attente de confirmation
          </h3>
          <div class="space-y-2">
            @for (p of virementsEnAttente(); track p.id) {
              <div class="flex items-center justify-between bg-white rounded-lg px-4 py-2.5 border border-amber-100">
                <div class="text-sm">
                  <span class="font-medium text-coskas-dark">{{ p.membrePrenom }} {{ p.membreNom }}</span>
                  <span class="text-coskas-muted ml-2">— {{ p.referenceExterne }}</span>
                </div>
                <div class="flex items-center gap-3">
                  <span class="font-bold text-coskas-dark">{{ p.montantPaye | number:'1.0-0' }} FCFA</span>
                  @if (canConfirm()) {
                    <button (click)="confirmerVirement(p)" class="btn-primary text-xs py-1 px-3">Confirmer</button>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      }

      <!-- Filtres -->
      <div class="card p-4">
        <div class="flex flex-wrap items-center gap-3">
          <div>
            <label class="form-label mb-1">Activité</label>
            <select [(ngModel)]="filtreActiviteId" (change)="appliquerFiltres()" class="form-input w-56">
              <option value="">Toutes les activités</option>
              @for (a of activites(); track a.id) {
                <option [value]="a.id">{{ a.nom }}</option>
              }
            </select>
          </div>
          <div>
            <label class="form-label mb-1">Mode</label>
            <select [(ngModel)]="filtreMode" (change)="appliquerFiltres()" class="form-input w-44">
              <option value="">Tous les modes</option>
              @for (m of modesOpt; track m.value) {
                <option [value]="m.value">{{ m.label }}</option>
              }
            </select>
          </div>
          <div>
            <label class="form-label mb-1">Statut</label>
            <select [(ngModel)]="filtreStatut" (change)="appliquerFiltres()" class="form-input w-44">
              <option value="">Tous les statuts</option>
              @for (s of statutsOpt; track s.value) {
                <option [value]="s.value">{{ s.label }}</option>
              }
            </select>
          </div>
          <div class="self-end">
            <button (click)="reinitialiser()" class="btn-outline text-sm py-2">Réinitialiser</button>
          </div>
        </div>
      </div>

      <!-- Table -->
      @if (paiements().length === 0) {
        <app-empty-state
          title="Aucun paiement trouvé"
          subtitle="Les paiements s'affichent ici au fur et à mesure."
          iconPath="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z">
          <a routerLink="/cotisations" class="btn-primary mt-4 text-sm">Enregistrer un paiement</a>
        </app-empty-state>
      } @else {
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Membre</th>
                <th class="hidden md:table-cell">Activité</th>
                <th>Mode</th>
                <th class="text-right">Montant</th>
                <th>Statut</th>
                <th class="hidden lg:table-cell">Collecteur</th>
                <th class="hidden lg:table-cell">Référence</th>
                @if (canConfirm()) { <th></th> }
              </tr>
            </thead>
            <tbody>
              @for (p of paiements(); track p.id) {
                <tr>
                  <!-- Date -->
                  <td class="whitespace-nowrap">
                    <span class="text-sm text-coskas-dark">{{ p.datePaiement | date:'dd/MM/yyyy' }}</span>
                    <span class="block text-xs text-coskas-muted">{{ p.datePaiement | date:'HH:mm' }}</span>
                  </td>
                  <!-- Membre -->
                  <td>
                    <div class="flex items-center gap-2">
                      <div class="w-7 h-7 rounded-full bg-coskas-dark/80 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {{ initiales(p.membrePrenom, p.membreNom) }}
                      </div>
                      <p class="text-sm font-medium text-coskas-dark">{{ p.membrePrenom }} {{ p.membreNom }}</p>
                    </div>
                  </td>
                  <!-- Activité -->
                  <td class="hidden md:table-cell">
                    <span class="text-xs text-coskas-muted">{{ p.activiteNom ?? '—' }}</span>
                  </td>
                  <!-- Mode -->
                  <td>
                    <div class="flex items-center gap-1.5">
                      <span>{{ modeIcon(p.mode) }}</span>
                      <span class="text-xs font-medium text-coskas-dark">{{ modeLabel(p.mode) }}</span>
                    </div>
                  </td>
                  <!-- Montant -->
                  <td class="text-right">
                    <span class="font-bold text-coskas-dark">{{ p.montantPaye | number:'1.0-0' }}</span>
                    <span class="text-xs text-coskas-muted ml-0.5">FCFA</span>
                  </td>
                  <!-- Statut -->
                  <td>
                    <span class="badge" [ngClass]="badgeStatut(p.statut)">{{ labelStatut(p.statut) }}</span>
                  </td>
                  <!-- Collecteur -->
                  <td class="hidden lg:table-cell">
                    @if (p.collecteurEmail) {
                      <div>
                        <p class="text-xs text-coskas-dark">{{ p.collecteurEmail }}</p>
                        <p class="text-xs text-coskas-muted">{{ roleLabel(p.collecteurRole) }}</p>
                      </div>
                    } @else {
                      <span class="text-xs text-coskas-muted">—</span>
                    }
                  </td>
                  <!-- Référence -->
                  <td class="hidden lg:table-cell">
                    <span class="text-xs font-mono text-coskas-muted">{{ p.referenceExterne ?? '—' }}</span>
                  </td>
                  <!-- Confirmer virement -->
                  @if (canConfirm()) {
                    <td class="px-4 py-3 text-right">
                      @if (p.statut === 'EN_ATTENTE_CONFIRMATION' && p.mode === 'VIREMENT_BANCAIRE') {
                        <button (click)="confirmerVirement(p)" title="Confirmer le virement"
                                class="p-1.5 rounded-md text-coskas-muted hover:bg-coskas-green/10 hover:text-coskas-green transition-colors">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                          </svg>
                        </button>
                      }
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>

        <app-pagination
          [page]="page()"
          [totalPages]="totalPages()"
          [totalElements]="totalElements()"
          [pageSize]="pageSize()"
          (pageChange)="changerPage($event)"
          (sizeChange)="changerTaille($event)"/>
      }
    </div>

    <!-- ══ Modal : confirmer virement ════════════════════════════ -->
    <app-modal [open]="showConfirmer()" title="Confirmer le virement" size="sm" (closed)="showConfirmer.set(false)">
      @if (paiementCourant()) {
        <div class="space-y-4">
          <div class="bg-gray-50 border border-gray-100 p-4 space-y-2 text-sm">
            <div class="flex justify-between">
              <span class="text-coskas-muted">Membre</span>
              <span class="font-medium">{{ paiementCourant()!.membrePrenom }} {{ paiementCourant()!.membreNom }}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-coskas-muted">Montant</span>
              <span class="font-bold text-coskas-dark">{{ paiementCourant()!.montantPaye | number:'1.0-0' }} FCFA</span>
            </div>
            <div class="flex justify-between">
              <span class="text-coskas-muted">Référence</span>
              <span class="font-mono text-xs">{{ paiementCourant()!.referenceExterne }}</span>
            </div>
          </div>
          <p class="text-sm text-coskas-muted">Confirmez-vous avoir bien reçu ce virement bancaire ?</p>
          <div class="flex justify-end gap-3">
            <button (click)="showConfirmer.set(false)" class="btn-outline">Annuler</button>
            <button (click)="validerConfirmation()" [disabled]="saving()" class="btn-primary">
              @if (saving()) {
                <svg class="w-4 h-4 mr-2 animate-spin inline" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
              }
              Confirmer la réception
            </button>
          </div>
        </div>
      }
    </app-modal>
  `,
})
export class PaiementsComponent implements OnInit {
  paiements      = signal<Paiement[]>([]);
  activites      = signal<Activite[]>([]);
  loading        = signal(true);
  saving         = signal(false);
  page           = signal(0);
  totalPages     = signal(0);
  totalElements  = signal(0);
  pageSize       = signal(20);

  filtreActiviteId: string | number = '';
  filtreMode     = '';
  filtreStatut   = '';

  showConfirmer   = signal(false);
  paiementCourant = signal<Paiement | null>(null);

  modesOpt = [
    { value: 'CASH',              label: 'Espèces' },
    { value: 'WAVE',              label: 'Wave' },
    { value: 'ORANGE_MONEY',      label: 'Orange Money' },
    { value: 'VIREMENT_BANCAIRE', label: 'Virement' },
  ];

  statutsOpt = [
    { value: 'SUCCES',                  label: 'Succès' },
    { value: 'EN_COURS',                label: 'En cours' },
    { value: 'EN_ATTENTE_CONFIRMATION', label: 'En attente confirmation' },
    { value: 'ECHOUE',                  label: 'Échoué' },
    { value: 'ANNULE',                  label: 'Annulé' },
    { value: 'INIT',                    label: 'Initié' },
  ];

  virementsEnAttente = computed(() =>
    this.paiements().filter(p => p.statut === 'EN_ATTENTE_CONFIRMATION' && p.mode === 'VIREMENT_BANCAIRE')
  );

  kpis = computed(() => {
    const liste  = this.paiements();
    const succes = liste.filter(p => p.statut === 'SUCCES');
    const totalCash = succes.filter(p => p.mode === 'CASH').reduce((s, p) => s + p.montantPaye, 0);
    const totalMob  = succes.filter(p => p.mode === 'WAVE' || p.mode === 'ORANGE_MONEY').reduce((s, p) => s + p.montantPaye, 0);
    const totalVir  = succes.filter(p => p.mode === 'VIREMENT_BANCAIRE').reduce((s, p) => s + p.montantPaye, 0);
    const totalAtt  = this.virementsEnAttente().length;
    return [
      { label: 'Espèces',                 value: `${totalCash.toLocaleString('fr')} FCFA`, accent: 'stat-card-green', valueClass: 'text-xl', line: 'bg-coskas-green' },
      { label: 'Mobile Money',            value: `${totalMob.toLocaleString('fr')} FCFA`,  accent: 'stat-card-blue',  valueClass: 'text-xl', line: 'bg-blue-400'    },
      { label: 'Virements confirmés',     value: `${totalVir.toLocaleString('fr')} FCFA`,  accent: 'stat-card-green', valueClass: 'text-xl', line: 'bg-coskas-green' },
      { label: 'En attente confirmation', value: `${totalAtt}`, accent: totalAtt > 0 ? 'stat-card-amber' : 'stat-card-gray', valueClass: totalAtt > 0 ? 'text-2xl text-amber-600' : 'text-2xl', line: totalAtt > 0 ? 'bg-amber-400' : 'bg-gray-300' },
    ];
  });

  canConfirm = computed(() => this.auth.hasRole('ADMIN', 'TRESORIER'));

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private toast: ToastService,
  ) {}

  ngOnInit() {
    this.charger();
    this.api.getActivites(0, 100).subscribe(p => this.activites.set(p.content));
  }

  charger() {
    this.loading.set(true);
    const activiteId = this.filtreActiviteId ? +this.filtreActiviteId : undefined;
    const mode   = this.filtreMode   || undefined;
    const statut = this.filtreStatut || undefined;
    this.api.getPaiements(this.page(), this.pageSize(), activiteId, mode, statut).subscribe({
      next: p => {
        this.paiements.set(p.content);
        this.totalPages.set(p.totalPages);
        this.totalElements.set(p.totalElements);
        this.loading.set(false);
      },
      error: () => { this.toast.error('Erreur chargement paiements.'); this.loading.set(false); },
    });
  }

  appliquerFiltres() { this.page.set(0); this.charger(); }

  reinitialiser() {
    this.filtreActiviteId = '';
    this.filtreMode       = '';
    this.filtreStatut     = '';
    this.page.set(0);
    this.charger();
  }

  changerPage(p: number)   { this.page.set(p); this.charger(); }
  changerTaille(s: number) { this.pageSize.set(s); this.page.set(0); this.charger(); }

  confirmerVirement(p: Paiement) { this.paiementCourant.set(p); this.showConfirmer.set(true); }

  validerConfirmation() {
    const p = this.paiementCourant();
    if (!p?.referenceExterne) return;
    this.saving.set(true);
    this.api.confirmerVirement(p.referenceExterne).subscribe({
      next: () => {
        this.saving.set(false);
        this.showConfirmer.set(false);
        this.toast.success('Virement confirmé avec succès.');
        this.charger();
      },
      error: (e: any) => {
        this.saving.set(false);
        this.toast.error(e?.error?.message ?? 'Erreur lors de la confirmation.');
      },
    });
  }

  initiales(prenom?: string, nom?: string) {
    return `${prenom?.[0] ?? ''}${nom?.[0] ?? ''}`.toUpperCase();
  }

  modeIcon(m: ModePaiement) {
    return ({ CASH: '💵', WAVE: '📱', ORANGE_MONEY: '🟠', VIREMENT_BANCAIRE: '🏦' } as Record<string, string>)[m] ?? '💳';
  }

  modeLabel(m: ModePaiement) {
    return ({ CASH: 'Espèces', WAVE: 'Wave', ORANGE_MONEY: 'Orange Money', VIREMENT_BANCAIRE: 'Virement' } as Record<string, string>)[m] ?? m;
  }

  roleLabel(role?: string) {
    return ({ ADMIN: 'Admin', TRESORIER: 'Trésorier', SUPERVISEUR: 'Superviseur', COLLECTEUR: 'Collecteur', MEMBRE: 'Membre' } as Record<string, string>)[role ?? ''] ?? role ?? '';
  }

  badgeStatut(s: StatutPaiement) {
    return ({
      SUCCES:                  'bg-green-100 text-coskas-green',
      EN_COURS:                'bg-blue-100 text-blue-700',
      EN_ATTENTE_CONFIRMATION: 'bg-amber-100 text-amber-700',
      ECHOUE:                  'bg-red-100 text-red-600',
      ANNULE:                  'bg-gray-100 text-gray-500',
      INIT:                    'bg-gray-100 text-gray-500',
    } as Record<string, string>)[s] ?? 'bg-gray-100 text-gray-500';
  }

  labelStatut(s: StatutPaiement) {
    return ({
      SUCCES:                  '✓ Succès',
      EN_COURS:                'En cours',
      EN_ATTENTE_CONFIRMATION: 'À confirmer',
      ECHOUE:                  'Échoué',
      ANNULE:                  'Annulé',
      INIT:                    'Initié',
    } as Record<string, string>)[s] ?? s;
  }
}
