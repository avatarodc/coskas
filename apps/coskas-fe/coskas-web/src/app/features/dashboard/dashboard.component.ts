import { Component, OnInit, OnDestroy, signal, computed, effect } from '@angular/core';
import { CommonModule, DecimalPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { DashboardStats } from '../../core/models';
import { DashboardWsService } from '../../core/services/dashboard-ws.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DecimalPipe, DatePipe, RouterLink],
  template: `
    <div class="space-y-5 animate-fade-in">

      <!-- En-tête + sélecteur d'année -->
      <div class="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 class="page-title">Tableau de bord</h1>
          <p class="page-subtitle">Vue d'ensemble des cotisations COSKAS — {{ annee() }}</p>
        </div>
        <div class="flex items-center gap-3 shrink-0">
          <!-- Indicateur WebSocket temps réel -->
          <span class="text-xs flex items-center gap-1"
                [class]="ws.connected() ? 'text-coskas-green' : 'text-gray-300'">
            <span class="w-1.5 h-1.5 rounded-full"
                  [class]="ws.connected() ? 'bg-coskas-green animate-pulse' : 'bg-gray-300'"></span>
            {{ ws.connected() ? 'Temps réel' : 'Hors ligne' }}
          </span>
          <!-- Sélecteur d'année -->
          <div class="flex items-center gap-1">
            @for (a of anneesDisponibles(); track a) {
              <button (click)="changerAnnee(a)"
                      [class]="a === annee()
                        ? 'px-3 py-1.5 rounded-md text-xs font-semibold bg-coskas-green text-white'
                        : 'px-3 py-1.5 rounded-md text-xs font-semibold text-coskas-muted hover:bg-gray-100'">
                {{ a }}
              </button>
            }
          </div>
        </div>
      </div>

      <!-- Actions rapides -->
      <div class="flex flex-wrap gap-2">
        @for (action of actionsRapides; track action.label) {
          <a [routerLink]="action.route"
             class="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold
                    border transition-all duration-150 active:scale-95"
             [ngClass]="action.btnClass">
            <svg class="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" [attr.d]="action.icon"/>
            </svg>
            {{ action.label }}
          </a>
        }
      </div>

      <!-- Skeleton -->
      @if (loading()) {
        <div class="grid grid-cols-2 xl:grid-cols-4 gap-4">
          @for (i of [1,2,3,4]; track i) {
            <div class="h-28 rounded-lg bg-white border border-gray-200 animate-pulse"></div>
          }
        </div>
      }

      @if (!loading() && stats()) {

        <!-- 4 chiffres clés -->
        <div class="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <div class="stat-card stat-card-green animate-fade-in">
            <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted pt-2">Membres actifs</p>
            <p class="text-[2.4rem] font-display font-bold text-coskas-dark leading-none mt-1">
              {{ stats()!.totalMembresActifs | number }}
            </p>
            <div class="mt-auto pt-3 flex items-center gap-1.5">
              <span class="inline-block w-4 h-[2px] bg-coskas-green rounded-full"></span>
              <span class="text-[10px] text-coskas-muted">membres inscrits</span>
            </div>
          </div>

          <div class="stat-card stat-card-blue animate-fade-in">
            <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted pt-2">Activités</p>
            <p class="text-[2.4rem] font-display font-bold text-coskas-dark leading-none mt-1">
              {{ stats()!.totalActivites | number }}
            </p>
            <div class="mt-auto pt-3 flex items-center gap-1.5">
              <span class="inline-block w-4 h-[2px] bg-blue-400 rounded-full"></span>
              <span class="text-[10px] text-coskas-muted">organisées</span>
            </div>
          </div>

          <div class="stat-card stat-card-green animate-fade-in">
            <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted pt-2">Total collecté</p>
            <p class="font-display font-bold text-coskas-dark leading-none mt-1">
              <span class="text-[1.8rem]">{{ stats()!.montantTotalCollecte | number:'1.0-0' }}</span>
              <span class="text-xs font-body font-normal text-coskas-muted ml-1">FCFA</span>
            </p>
            <div class="mt-auto pt-3 flex items-center gap-1.5">
              <span class="inline-block w-4 h-[2px] bg-coskas-green rounded-full"></span>
              <span class="text-[10px] text-coskas-muted">sur {{ stats()!.montantTotalDu | number:'1.0-0' }}</span>
            </div>
          </div>

          <div class="stat-card stat-card-red animate-fade-in">
            <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted pt-2">En retard</p>
            <p class="text-[2.4rem] font-display font-bold leading-none mt-1"
               [class]="stats()!.totalCotisationsEnRetard > 0 ? 'text-red-500' : 'text-coskas-dark'">
              {{ stats()!.totalCotisationsEnRetard | number }}
            </p>
            <div class="mt-auto pt-3 flex items-center gap-1.5">
              <span class="inline-block w-4 h-[2px] bg-red-400 rounded-full"></span>
              <span class="text-[10px] text-coskas-muted">{{ stats()!.totalCotisationsEnAttente }} en attente</span>
            </div>
          </div>
        </div>

        <!-- Recouvrement + Bilan -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div class="card animate-fade-in">
            <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted mb-4">Taux de recouvrement</p>
            <div class="flex items-baseline gap-3 mb-4">
              <span class="text-[2.8rem] font-display font-bold text-coskas-dark leading-none">
                {{ stats()!.tauxRecouvrement | number:'1.0-0' }}<span class="text-xl">%</span>
              </span>
              <span [class]="tauxBadgeClass()">{{ tauxLabel() }}</span>
            </div>
            <div class="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div class="h-full rounded-full transition-all duration-700"
                   [class]="tauxBarClass()"
                   [style.width]="(stats()!.tauxRecouvrement | number:'1.0-0') + '%'">
              </div>
            </div>
            <div class="flex justify-between text-[10px] text-gray-300 mt-1.5 font-mono">
              <span>0</span><span>50%</span><span>100%</span>
            </div>
          </div>

          <div class="card lg:col-span-2 animate-fade-in">
            <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted mb-5">Bilan financier</p>
            <div class="grid grid-cols-3 divide-x divide-gray-100">
              <div class="text-center px-4">
                <p class="text-[10px] text-coskas-muted uppercase tracking-wide mb-2">Collecté</p>
                <p class="font-display font-bold text-coskas-green text-2xl leading-none">
                  {{ stats()!.montantTotalCollecte | number:'1.0-0' }}
                </p>
                <div class="mt-2 mx-auto w-6 h-[2px] bg-coskas-green/40 rounded-full"></div>
              </div>
              <div class="text-center px-4">
                <p class="text-[10px] text-coskas-muted uppercase tracking-wide mb-2">Dépenses</p>
                <p class="font-display font-bold text-red-500 text-2xl leading-none">
                  {{ stats()!.montantTotalDepenses | number:'1.0-0' }}
                </p>
                <div class="mt-2 mx-auto w-6 h-[2px] bg-red-300 rounded-full"></div>
              </div>
              <div class="text-center px-4">
                <p class="text-[10px] text-coskas-muted uppercase tracking-wide mb-2">Solde net</p>
                <p class="font-display font-bold text-2xl leading-none"
                   [class]="stats()!.soldeGlobal >= 0 ? 'text-coskas-green' : 'text-red-500'">
                  {{ stats()!.soldeGlobal | number:'1.0-0' }}
                </p>
                <div class="mt-2 mx-auto w-6 h-[2px] rounded-full"
                     [class]="stats()!.soldeGlobal >= 0 ? 'bg-coskas-green/40' : 'bg-red-300'"></div>
              </div>
            </div>
            <p class="text-center text-[10px] text-coskas-muted mt-3">FCFA</p>
          </div>
        </div>

        <!-- Répartition (avec PARTIELLE) -->
        <div class="card animate-fade-in">
          <div class="flex items-center justify-between mb-4">
            <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted">Répartition des cotisations</p>
            <a routerLink="/cotisations" class="text-xs text-coskas-green hover:underline underline-offset-2">Voir tout →</a>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
            @for (item of statutItems(); track item.label) {
              <div class="flex flex-col gap-2 p-4 rounded-md border border-gray-100 hover:border-gray-200 transition-colors">
                <div class="w-6 h-[3px] rounded-full" [style.background]="item.color"></div>
                <p class="text-[10px] text-coskas-muted uppercase tracking-wide">{{ item.label }}</p>
                <p class="font-display font-bold text-coskas-dark text-2xl leading-none">{{ item.value | number }}</p>
              </div>
            }
          </div>
        </div>

        <!-- Activités en cours -->
        @if (activitesEnCours().length > 0) {
          <div class="card animate-fade-in">
            <div class="flex items-center justify-between mb-4">
              <div class="flex items-center gap-2">
                <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted">Activités en cours</p>
                @if (activitesEnCours().length > 5) {
                  <span class="text-[10px] font-semibold bg-coskas-green/10 text-coskas-green px-1.5 py-0.5 rounded-full">
                    +{{ activitesEnCours().length - 5 }} autres
                  </span>
                }
              </div>
              <a routerLink="/activites" class="text-xs text-coskas-green hover:underline underline-offset-2">Voir tout →</a>
            </div>
            <div class="space-y-3">
              @for (a of activitesEnCours().slice(0, 5); track a.id) {
                <div class="flex items-center gap-4 p-3 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
                  <!-- Infos -->
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center gap-2 mb-1">
                      <p class="text-sm font-medium text-coskas-dark truncate">{{ a.nom }}</p>
                      <span class="text-[10px] px-1.5 py-0.5 rounded-full font-semibold shrink-0"
                            [ngClass]="a.statut === 'OUVERTE' ? 'bg-green-100 text-coskas-green' : 'bg-amber-100 text-amber-700'">
                        {{ a.statut === 'OUVERTE' ? 'Ouverte' : 'Planifiée' }}
                      </span>
                    </div>
                    <div class="flex items-center gap-3 text-[11px] text-coskas-muted">
                      <span>{{ a.dateEvenement | date:'dd/MM/yyyy' }}</span>
                      <span>·</span>
                      <span class="text-coskas-green font-medium">{{ a.cotisationsPayees }}/{{ a.totalCotisations }} payées</span>
                      @if (a.cotisationsEnRetard > 0) {
                        <span>·</span>
                        <span class="text-red-500">{{ a.cotisationsEnRetard }} en retard</span>
                      }
                    </div>
                  </div>
                  <!-- Taux + barre -->
                  <div class="shrink-0 text-right w-24">
                    <p class="text-sm font-bold font-display"
                       [ngClass]="a.tauxRecouvrement >= 80 ? 'text-coskas-green' : a.tauxRecouvrement >= 50 ? 'text-amber-600' : 'text-red-500'">
                      {{ a.tauxRecouvrement | number:'1.0-0' }}%
                    </p>
                    <div class="h-1.5 bg-gray-100 rounded-full mt-1 overflow-hidden">
                      <div class="h-full rounded-full transition-all duration-500"
                           [ngClass]="a.tauxRecouvrement >= 80 ? 'bg-coskas-green' : a.tauxRecouvrement >= 50 ? 'bg-amber-400' : 'bg-red-400'"
                           [style.width]="a.tauxRecouvrement + '%'">
                      </div>
                    </div>
                    <p class="text-[10px] text-coskas-muted mt-0.5 font-mono">
                      {{ a.montantCollecte | number:'1.0-0' }} F
                    </p>
                  </div>
                  <!-- Lien -->
                  <a [routerLink]="['/cotisations']" [queryParams]="{ activiteId: a.id }"
                     class="shrink-0 p-1.5 rounded-md text-coskas-muted hover:bg-coskas-light hover:text-coskas-green transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                    </svg>
                  </a>
                </div>
              }
            </div>
          </div>
        }

        <!-- Paiements récents -->
        @if (paiementsRecents().length > 0) {
          <div class="card animate-fade-in">
            <div class="flex items-center justify-between mb-4">
              <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted">Paiements récents</p>
              <a routerLink="/paiements" class="text-xs text-coskas-green hover:underline underline-offset-2">Voir tout →</a>
            </div>
            <div class="divide-y divide-gray-50">
              @for (p of paiementsRecents(); track p.id) {
                <div class="flex items-center gap-3 py-2.5">
                  <div class="w-8 h-8 rounded-full bg-coskas-dark flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {{ (p.membrePrenom?.[0] ?? '') + (p.membreNom?.[0] ?? '') }}
                  </div>
                  <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-coskas-dark truncate">
                      {{ p.membrePrenom }} {{ p.membreNom }}
                    </p>
                    <p class="text-[11px] text-coskas-muted truncate">{{ p.activiteNom }}</p>
                  </div>
                  <div class="shrink-0 text-right">
                    <p class="text-sm font-bold text-coskas-green font-mono">
                      +{{ p.montantPaye | number:'1.0-0' }} F
                    </p>
                    <p class="text-[10px] text-coskas-muted">
                      {{ modePaiementLabel(p.mode) }} · {{ p.datePaiement | date:'dd/MM' }}
                    </p>
                  </div>
                </div>
              }
            </div>
          </div>
        }

        <!-- Retards -->
        @if (mauvaisPayeurs().length > 0) {
          <div class="card animate-fade-in">
            <div class="flex items-center justify-between mb-4">
              <p class="text-[10px] font-bold uppercase tracking-[.14em] text-coskas-muted">Retards de cotisation</p>
              <span class="badge badge-red">{{ mauvaisPayeurs().length }}</span>
            </div>
            <div class="table-wrapper">
              <table class="table">
                <thead>
                  <tr>
                    <th>Membre</th>
                    <th class="hidden md:table-cell">Section</th>
                    <th>Activité</th>
                    <th class="text-right">Restant (FCFA)</th>
                    <th class="text-right">Retard</th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of mauvaisPayeurs().slice(0, 8); track p.membreId) {
                    <tr>
                      <td>
                        <p class="font-medium text-coskas-dark">{{ p.nomComplet }}</p>
                        <p class="text-xs text-coskas-muted">{{ p.telephone }}</p>
                      </td>
                      <td class="hidden md:table-cell text-coskas-muted">{{ p.section }}</td>
                      <td>{{ p.nomActivite }}</td>
                      <td class="text-right font-semibold text-red-500 font-mono">{{ p.montantRestant | number:'1.0-0' }}</td>
                      <td class="text-right"><span class="badge badge-red">{{ p.joursRetard }}j</span></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }
      }
    </div>
  `,
})
export class DashboardComponent implements OnInit, OnDestroy {
  stats             = signal<DashboardStats | null>(null);
  mauvaisPayeurs    = signal<any[]>([]);
  activitesEnCours  = signal<any[]>([]);
  paiementsRecents  = signal<any[]>([]);
  loading           = signal(true);
  annee             = signal<number>(new Date().getFullYear());

  anneesDisponibles = computed(() => {
    const y = new Date().getFullYear();
    return [y, y - 1, y - 2];
  });

  actionsRapides = [
    { label: 'Nouvelle activité', route: '/activites',  icon: 'M12 4v16m8-8H4',
      btnClass: 'bg-coskas-green text-white border-coskas-green hover:bg-green-700 hover:border-green-700' },
    { label: 'Membres',           route: '/membres',    icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
      btnClass: 'bg-white text-coskas-dark border-gray-300 hover:bg-gray-50 hover:border-gray-400' },
    { label: 'Paiements',         route: '/paiements',  icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
      btnClass: 'bg-white text-coskas-dark border-gray-300 hover:bg-gray-50 hover:border-gray-400' },
    { label: 'Cotisations',       route: '/cotisations', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
      btnClass: 'bg-white text-coskas-dark border-gray-300 hover:bg-gray-50 hover:border-gray-400' },
  ];

  constructor(private api: ApiService, readonly ws: DashboardWsService) {
    // effect() doit être appelé dans le constructeur (injection context) en Angular 18
    effect(() => {
      const ev = this.ws.lastEvent();
      if (ev?.type === 'NOUVEAU_PAIEMENT') {
        // Recharger les stats et la liste des paiements récents
        this.charger();
        this.api.getPaiementsRecents(8).subscribe({ next: r => this.paiementsRecents.set(r) });
      }
    });
  }

  ngOnInit() {
    this.charger();
    this.api.getMauvaisPayeurs(0).subscribe({ next: r => this.mauvaisPayeurs.set(r) });
    this.api.getActivitesEnCours().subscribe({ next: r => this.activitesEnCours.set(r) });
    this.api.getPaiementsRecents(8).subscribe({ next: r => this.paiementsRecents.set(r) });
    this.ws.connect();
  }

  ngOnDestroy() {
    this.ws.disconnect();
  }

  charger() {
    this.loading.set(true);
    this.api.getDashboardStats(this.annee()).subscribe({
      next: s => { this.stats.set(s); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  changerAnnee(a: number) { this.annee.set(a); this.charger(); }

  statutItems() {
    const s = this.stats()!;
    return [
      { label: 'Payées',     value: s.totalCotisationsPayees,     color: '#00882a' },
      { label: 'En attente', value: s.totalCotisationsEnAttente,  color: '#f59e0b' },
      { label: 'Partielles', value: s.totalCotisationsPartielles, color: '#3b82f6' },
      { label: 'En retard',  value: s.totalCotisationsEnRetard,   color: '#ef4444' },
      { label: 'Dispensées', value: s.totalCotisationsDispensees, color: '#9ca3af' },
    ];
  }

  modePaiementLabel(mode: string) {
    return ({ CASH: 'Espèces', WAVE: 'Wave', ORANGE_MONEY: 'Orange Money', VIREMENT_BANCAIRE: 'Virement' } as any)[mode] ?? mode;
  }

  tauxBadgeClass() {
    const t = this.stats()?.tauxRecouvrement ?? 0;
    return t >= 80 ? 'badge badge-green' : t >= 50 ? 'badge badge-amber' : 'badge badge-red';
  }

  tauxLabel() {
    const t = this.stats()?.tauxRecouvrement ?? 0;
    return t >= 80 ? 'Bon' : t >= 50 ? 'Moyen' : 'Faible';
  }

  tauxBarClass() {
    const t = this.stats()?.tauxRecouvrement ?? 0;
    return t >= 80 ? 'bg-coskas-green' : t >= 50 ? 'bg-amber-400' : 'bg-red-500';
  }
}
