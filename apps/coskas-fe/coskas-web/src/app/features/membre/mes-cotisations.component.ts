import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { Cotisation } from '../../core/models';

@Component({
  selector: 'app-mes-cotisations',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent, EmptyStateComponent, PaginationComponent],
  template: `
    <div class="animate-fade-in space-y-5">

      <div>
        <h1 class="page-title">Mes cotisations</h1>
        <p class="page-subtitle">Historique de vos cotisations et leur statut de paiement</p>
      </div>

      <!-- Résumé chiffré -->
      @if (!loading() && cotisations().length > 0) {
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div class="stat-card">
            <p class="text-xs text-coskas-muted uppercase tracking-wide">Total dû</p>
            <p class="text-xl font-bold text-coskas-dark mt-1">{{ totalDu() | number }} FCFA</p>
          </div>
          <div class="stat-card">
            <p class="text-xs text-coskas-muted uppercase tracking-wide">Total payé</p>
            <p class="text-xl font-bold text-coskas-green mt-1">{{ totalPaye() | number }} FCFA</p>
          </div>
          <div class="stat-card">
            <p class="text-xs text-coskas-muted uppercase tracking-wide">Reste à payer</p>
            <p class="text-xl font-bold mt-1"
               [class.text-red-500]="totalRestant() > 0"
               [class.text-coskas-green]="totalRestant() === 0">
              {{ totalRestant() | number }} FCFA
            </p>
          </div>
          <div class="stat-card">
            <p class="text-xs text-coskas-muted uppercase tracking-wide">En retard</p>
            <p class="text-xl font-bold mt-1"
               [class.text-red-500]="nbRetard() > 0"
               [class.text-gray-400]="nbRetard() === 0">
              {{ nbRetard() }}
            </p>
          </div>
        </div>
      } @else if (cotisations().length === 0) {
        <app-empty-state
          title="Aucune cotisation"
          subtitle="Vous n'avez pas encore de cotisations enregistrées."
          iconPath="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2">
        </app-empty-state>
      } @else {
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>Activité</th>
                <th class="text-right">Montant dû</th>
                <th class="text-right">Payé</th>
                <th class="text-right hidden sm:table-cell">Restant</th>
                <th class="text-center">Statut</th>
                <th class="hidden md:table-cell">Échéance</th>
              </tr>
            </thead>
            <tbody>
              @for (c of cotisations(); track c.id) {
                <tr class="hover:bg-gray-50/40 transition-colors">
                  <td>
                    <p class="text-sm font-medium text-coskas-dark">{{ c.activiteNom ?? '—' }}</p>
                  </td>
                  <td class="text-right font-mono text-sm">{{ c.montantDu | number }} F</td>
                  <td class="text-right font-mono text-sm text-coskas-green">{{ c.montantPaye | number }} F</td>
                  <td class="text-right font-mono text-sm hidden sm:table-cell"
                      [class.text-red-500]="c.montantRestant > 0">
                    {{ c.montantRestant | number }} F
                  </td>
                  <td class="text-center">
                    <span class="text-xs font-semibold px-2 py-0.5 rounded-full"
                          [ngClass]="statutClass(c.statut)">
                      {{ statutLabel(c.statut) }}
                    </span>
                  </td>
                  <td class="hidden md:table-cell text-sm text-coskas-muted">
                    {{ c.dateEcheance ? (c.dateEcheance | date:'dd/MM/yyyy') : '—' }}
                  </td>
                </tr>
              }
            </tbody>
          </table>
          <div class="px-4 py-2 border-t border-gray-100">
            <app-pagination
              [page]="page()"
              [totalPages]="totalPages()"
              [totalElements]="totalElements()"
              [pageSize]="pageSize()"
              (pageChange)="onPage($event)"
              (sizeChange)="onSize($event)">
            </app-pagination>
          </div>
        </div>
      }
    </div>
  `,
})
export class MesCotisationsComponent implements OnInit {
  cotisations  = signal<Cotisation[]>([]);
  loading      = signal(true);
  page         = signal(0);
  pageSize     = signal(10);
  totalPages   = signal(0);
  totalElements = signal(0);

  totalDu      = signal(0);
  totalPaye    = signal(0);
  totalRestant = signal(0);
  nbRetard     = signal(0);

  constructor(readonly auth: AuthService, private api: ApiService) {}

  ngOnInit() { this.charger(); }

  charger() {
    const membreId = this.auth.membreId();
    if (!membreId) return;
    this.loading.set(true);
    this.api.getCotisationsMembre(membreId, this.page(), this.pageSize()).subscribe({
      next: res => {
        this.cotisations.set(res.content);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
        this.calculerResume();
      },
      error: () => this.loading.set(false),
    });
  }

  private calculerResume() {
    const list = this.cotisations();
    this.totalDu.set(list.reduce((s, c) => s + c.montantDu, 0));
    this.totalPaye.set(list.reduce((s, c) => s + c.montantPaye, 0));
    this.totalRestant.set(list.reduce((s, c) => s + c.montantRestant, 0));
    this.nbRetard.set(list.filter(c => c.statut === 'EN_RETARD').length);
  }

  onPage(p: number) { this.page.set(p); this.charger(); }
  onSize(s: number) { this.pageSize.set(s); this.page.set(0); this.charger(); }

  statutLabel(s: string) {
    return ({ EN_ATTENTE: 'En attente', PAYEE: 'Payée', PARTIELLE: 'Partielle',
              EN_RETARD: 'En retard', DISPENSEE: 'Dispensée' } as any)[s] ?? s;
  }

  statutClass(s: string) {
    return ({ EN_ATTENTE: 'bg-yellow-100 text-yellow-700',
              PAYEE:      'bg-green-100 text-coskas-green',
              PARTIELLE:  'bg-blue-100 text-blue-700',
              EN_RETARD:  'bg-red-100 text-red-600',
              DISPENSEE:  'bg-gray-100 text-gray-500' } as any)[s] ?? 'bg-gray-100 text-gray-500';
  }
}
