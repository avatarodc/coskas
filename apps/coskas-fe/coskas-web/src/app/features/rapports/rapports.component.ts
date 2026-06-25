import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../shared/services/toast.service';
import { SearchableSelectComponent, SelectOption } from '../../shared/components/searchable-select.component';
import { Activite } from '../../core/models';

type RapportKey =
  | 'activite-pdf'
  | 'activite-excel'
  | 'annuel-pdf'
  | 'annuel-excel'
  | 'mauvais-pdf'
  | 'mauvais-excel';

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

@Component({
  selector: 'app-rapports',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchableSelectComponent],
  template: `
    <div class="animate-fade-in space-y-6">

      <!-- En-tête -->
      <div>
        <h1 class="page-title">Rapports &amp; Exports</h1>
        <p class="page-subtitle">Téléchargez les rapports de suivi et statistiques</p>
      </div>

      <!-- ── Carte 1 : Rapport par activité ───────────────────────────── -->
      <div class="card p-5 space-y-4">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg bg-coskas-green/10 flex items-center justify-center shrink-0">
            <svg class="w-5 h-5 text-coskas-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
          </div>
          <div>
            <h2 class="text-sm font-semibold text-coskas-dark">Rapport par activité</h2>
            <p class="text-xs text-coskas-muted">Liste des cotisations avec statuts et montants</p>
          </div>
        </div>

        <div class="flex flex-wrap items-end gap-4">
          <div class="flex-1 min-w-52">
            <label class="form-label mb-1">Activité</label>
            @if (loadingActivites()) {
              <div class="form-input flex items-center gap-2 text-coskas-muted text-sm">
                <div class="w-3.5 h-3.5 border-2 border-coskas-green border-t-transparent rounded-full animate-spin"></div>
                Chargement…
              </div>
            } @else {
              <app-searchable-select
                [options]="activiteOpts()"
                [value]="activiteId"
                placeholder="— Sélectionnez une activité —"
                (valueChange)="activiteId = $event">
              </app-searchable-select>
            }
          </div>
          <div class="flex gap-2 shrink-0">
            <button (click)="downloadActivitePdf()" [disabled]="activiteId == null || loading('activite-pdf')"
                    class="btn-primary flex items-center gap-2">
              @if (loading('activite-pdf')) {
                <div class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              } @else {
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                </svg>
              }
              PDF
            </button>
            <button (click)="downloadActiviteExcel()" [disabled]="activiteId == null || loading('activite-excel')"
                    class="btn-outline flex items-center gap-2">
              @if (loading('activite-excel')) {
                <div class="w-3.5 h-3.5 border-2 border-coskas-green border-t-transparent rounded-full animate-spin"></div>
              } @else {
                <svg class="w-4 h-4 text-coskas-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M3 10h18M3 14h18M10 3v18M14 3v18M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z"/>
                </svg>
              }
              Excel
            </button>
          </div>
        </div>
      </div>

      <!-- ── Carte 2 : Rapport annuel global ──────────────────────────── -->
      <div class="card p-5 space-y-4">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg bg-coskas-green/10 flex items-center justify-center shrink-0">
            <svg class="w-5 h-5 text-coskas-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
            </svg>
          </div>
          <div>
            <h2 class="text-sm font-semibold text-coskas-dark">Rapport annuel global</h2>
            <p class="text-xs text-coskas-muted">Statistiques annuelles et taux de recouvrement par activité</p>
          </div>
        </div>

        <div class="flex flex-wrap items-end gap-4">
          <div class="w-40">
            <label class="form-label mb-1">Année</label>
            <select [(ngModel)]="annee" class="form-input">
              @for (a of annees; track a) {
                <option [value]="a">{{ a }}</option>
              }
            </select>
          </div>
          <div class="flex gap-2 shrink-0">
            <button (click)="downloadAnnuelPdf()" [disabled]="loading('annuel-pdf')"
                    class="btn-primary flex items-center gap-2">
              @if (loading('annuel-pdf')) {
                <div class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              } @else {
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/>
                </svg>
              }
              PDF
            </button>
            <button (click)="downloadAnnuelExcel()" [disabled]="loading('annuel-excel')"
                    class="btn-outline flex items-center gap-2">
              @if (loading('annuel-excel')) {
                <div class="w-3.5 h-3.5 border-2 border-coskas-green border-t-transparent rounded-full animate-spin"></div>
              } @else {
                <svg class="w-4 h-4 text-coskas-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M3 10h18M3 14h18M10 3v18M14 3v18M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z"/>
                </svg>
              }
              Excel
            </button>
          </div>
        </div>
      </div>

      <!-- ── Carte 3 : Mauvais payeurs ─────────────────────────────────── -->
      <div class="card p-5 space-y-4">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center shrink-0">
            <svg class="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
            </svg>
          </div>
          <div>
            <h2 class="text-sm font-semibold text-coskas-dark">Liste des mauvais payeurs</h2>
            <p class="text-xs text-coskas-muted">Membres en retard de cotisation avec jours de retard et montant restant</p>
          </div>
        </div>

        <div class="flex gap-2">
          <button (click)="downloadMauvaisPayeursPdf()" [disabled]="loading('mauvais-pdf')"
                  class="btn-primary flex items-center gap-2">
            @if (loading('mauvais-pdf')) {
              <div class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            } @else {
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/>
              </svg>
            }
            PDF
          </button>
          <button (click)="downloadMauvaisPayeursExcel()" [disabled]="loading('mauvais-excel')"
                  class="btn-outline flex items-center gap-2">
            @if (loading('mauvais-excel')) {
              <div class="w-3.5 h-3.5 border-2 border-coskas-green border-t-transparent rounded-full animate-spin"></div>
            } @else {
              <svg class="w-4 h-4 text-coskas-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M3 10h18M3 14h18M10 3v18M14 3v18M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z"/>
              </svg>
            }
            Excel
          </button>
        </div>
      </div>

    </div>
  `,
})
export class RapportsComponent implements OnInit {

  activites        = signal<Activite[]>([]);
  loadingActivites = signal(false);
  activiteId: number | null = null;

  activiteOpts = computed<SelectOption[]>(() =>
    this.activites().map(a => ({
      value: a.id,
      label: a.nom,
      sublabel: a.dateEvenement ? String(new Date(a.dateEvenement).getFullYear()) : undefined,
    }))
  );
  annee: number = new Date().getFullYear();
  annees: number[] = [];

  private loadingMap = signal<Set<RapportKey>>(new Set());

  constructor(
    private api: ApiService,
    private toast: ToastService,
  ) {
    const currentYear = new Date().getFullYear();
    for (let y = currentYear + 1; y >= 2024; y--) {
      this.annees.push(y);
    }
  }

  ngOnInit(): void {
    this.loadingActivites.set(true);
    this.api.getActivites(0, 200).subscribe({
      next: p => { this.activites.set(p.content); this.loadingActivites.set(false); },
      error: () => { this.toast.error('Erreur chargement des activités.'); this.loadingActivites.set(false); },
    });
  }

  loading(key: RapportKey): boolean {
    return this.loadingMap().has(key);
  }

  private setLoading(key: RapportKey, val: boolean): void {
    const s = new Set(this.loadingMap());
    if (val) s.add(key); else s.delete(key);
    this.loadingMap.set(s);
  }

  private download(key: RapportKey, obs: ReturnType<typeof this.api.downloadMauvaisPayeursPdf>, filename: string): void {
    if (this.loading(key)) return;
    this.setLoading(key, true);
    obs.subscribe({
      next: blob => {
        downloadBlob(blob, filename);
        this.setLoading(key, false);
      },
      error: () => {
        this.toast.error('Erreur lors du téléchargement du rapport.');
        this.setLoading(key, false);
      },
    });
  }

  downloadActivitePdf(): void {
    if (this.activiteId == null) return;
    const nom = this.activites().find(a => a.id === this.activiteId)?.nom ?? 'activite';
    this.download('activite-pdf', this.api.downloadRapportActivitePdf(this.activiteId), `rapport-${nom}.pdf`);
  }

  downloadActiviteExcel(): void {
    if (this.activiteId == null) return;
    const nom = this.activites().find(a => a.id === this.activiteId)?.nom ?? 'activite';
    this.download('activite-excel', this.api.downloadRapportActiviteExcel(this.activiteId), `rapport-${nom}.xlsx`);
  }

  downloadAnnuelPdf(): void {
    this.download('annuel-pdf', this.api.downloadRapportAnnuelPdf(this.annee), `rapport-annuel-${this.annee}.pdf`);
  }

  downloadAnnuelExcel(): void {
    this.download('annuel-excel', this.api.downloadRapportAnnuelExcel(this.annee), `rapport-annuel-${this.annee}.xlsx`);
  }

  downloadMauvaisPayeursPdf(): void {
    this.download('mauvais-pdf', this.api.downloadMauvaisPayeursPdf(), 'mauvais-payeurs.pdf');
  }

  downloadMauvaisPayeursExcel(): void {
    this.download('mauvais-excel', this.api.downloadMauvaisPayeursExcel(), 'mauvais-payeurs.xlsx');
  }
}
