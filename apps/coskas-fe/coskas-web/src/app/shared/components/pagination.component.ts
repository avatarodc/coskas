import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    @if (totalPages > 0) {
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3 px-1 py-2">

        <!-- Info résultats -->
        <p class="text-xs text-coskas-muted order-2 sm:order-1">
          @if (totalElements > 0) {
            {{ debut }}–{{ fin }} sur <strong class="text-coskas-dark">{{ totalElements | number }}</strong> résultats
          } @else {
            Aucun résultat
          }
        </p>

        <div class="flex items-center gap-3 order-1 sm:order-2">

          <!-- Sélecteur de taille -->
          <div class="flex items-center gap-1.5">
            <span class="text-xs text-coskas-muted whitespace-nowrap">Lignes</span>
            <select [ngModel]="pageSize" (ngModelChange)="onSizeChange($event)"
                    class="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-coskas-dark bg-white
                           focus:outline-none focus:border-coskas-green transition-colors cursor-pointer">
              @for (s of sizes; track s) {
                <option [value]="s">{{ s }}</option>
              }
            </select>
          </div>

          <!-- Séparateur -->
          <div class="h-4 w-px bg-gray-200"></div>

          <!-- Navigation -->
          <div class="flex items-center gap-1">
            <button (click)="goTo(page - 1)" [disabled]="page === 0"
                    class="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200
                           text-coskas-dark hover:border-coskas-green hover:text-coskas-green
                           transition-colors disabled:opacity-35 disabled:cursor-not-allowed">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
            <span class="px-2 text-xs text-coskas-muted whitespace-nowrap">
              {{ page + 1 }} / {{ totalPages }}
            </span>
            <button (click)="goTo(page + 1)" [disabled]="page >= totalPages - 1"
                    class="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200
                           text-coskas-dark hover:border-coskas-green hover:text-coskas-green
                           transition-colors disabled:opacity-35 disabled:cursor-not-allowed">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </button>
          </div>

        </div>
      </div>
    }
  `,
})
export class PaginationComponent implements OnChanges {
  @Input() page         = 0;
  @Input() totalPages   = 0;
  @Input() totalElements = 0;
  @Input() pageSize     = 20;
  @Input() sizes        = [5, 10, 20, 50];

  @Output() pageChange = new EventEmitter<number>();
  @Output() sizeChange = new EventEmitter<number>();

  debut = 0;
  fin   = 0;

  ngOnChanges(_: SimpleChanges) {
    this.debut = this.totalElements === 0 ? 0 : this.page * this.pageSize + 1;
    this.fin   = Math.min((this.page + 1) * this.pageSize, this.totalElements);
  }

  goTo(p: number)           { this.pageChange.emit(p); }
  onSizeChange(s: number)   { this.sizeChange.emit(+s); }
}
