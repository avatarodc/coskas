import {
  Component, Input, Output, EventEmitter, signal, computed,
  HostListener, ElementRef, inject, OnChanges, SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface SelectOption { value: any; label: string; sublabel?: string; }

@Component({
  selector: 'app-searchable-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="relative">
      <!-- Champ de saisie / affichage -->
      <div class="form-input flex items-center gap-2 cursor-pointer"
           [class.border-coskas-green]="open()"
           (click)="toggleOpen()">
        @if (selectedLabel()) {
          <span class="flex-1 text-coskas-dark dark:text-[#efefef] truncate">{{ selectedLabel() }}</span>
          <button type="button" (click)="clearSelection($event)"
                  class="text-gray-400 hover:text-red-400 transition-colors shrink-0">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        } @else {
          <span class="flex-1 text-gray-400 dark:text-gray-500">{{ placeholder }}</span>
        }
        <svg class="w-4 h-4 text-gray-400 shrink-0 transition-transform"
             [class.rotate-180]="open()"
             fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
        </svg>
      </div>

      <!-- Dropdown -->
      @if (open()) {
        <div class="absolute z-50 mt-1 w-full
                    bg-white dark:bg-[#1e1e1e]
                    border border-gray-200 dark:border-[#3a3a3a]
                    rounded-xl shadow-lg overflow-hidden">
          <!-- Recherche -->
          <div class="p-2 border-b border-gray-100 dark:border-[#3a3a3a]">
            <input #searchInput
                   [ngModel]="query()"
                   (ngModelChange)="query.set($event)"
                   class="w-full px-3 py-1.5 text-sm rounded-lg transition-colors
                          border border-gray-200 focus:outline-none focus:border-coskas-green
                          bg-white text-coskas-dark placeholder-gray-400
                          dark:bg-[#111111] dark:border-[#3a3a3a] dark:text-[#efefef]
                          dark:placeholder-[#555555] dark:focus:border-coskas-green"
                   placeholder="Rechercher…"
                   (click)="$event.stopPropagation()">
          </div>
          <!-- Options -->
          <ul class="max-h-52 overflow-y-auto py-1">
            @if (allowEmpty) {
              <li (click)="select(null)"
                  class="px-3 py-2 text-sm cursor-pointer italic
                         text-coskas-muted hover:bg-gray-50
                         dark:text-gray-400 dark:hover:bg-[#2a2a2a]">
                {{ emptyLabel }}
              </li>
            }
            @for (opt of filtered(); track opt.value) {
              <li (click)="select(opt.value)"
                  class="px-3 py-2 text-sm cursor-pointer transition-colors"
                  [ngClass]="currentValue() === opt.value
                    ? 'bg-coskas-green text-white'
                    : 'text-coskas-dark dark:text-[#efefef] hover:bg-coskas-green/10 dark:hover:bg-coskas-green/20'">
                <span class="font-medium">{{ opt.label }}</span>
                @if (opt.sublabel) {
                  <span class="ml-1.5 text-xs opacity-60">{{ opt.sublabel }}</span>
                }
              </li>
            } @empty {
              <li class="px-3 py-4 text-sm text-center text-coskas-muted dark:text-gray-500">
                Aucun résultat
              </li>
            }
          </ul>
        </div>
      }
    </div>
  `,
})
export class SearchableSelectComponent implements OnChanges {
  @Input() options:    SelectOption[] = [];
  @Input() value:      any = null;
  @Input() placeholder = 'Sélectionner…';
  @Input() allowEmpty  = false;
  @Input() emptyLabel  = '— Aucun —';

  @Output() valueChange = new EventEmitter<any>();

  private el = inject(ElementRef);

  // Mirrors des @Input() en signals pour que les computed() réagissent aux changements
  private _options = signal<SelectOption[]>([]);
  private _value   = signal<any>(null);

  open  = signal(false);
  query = signal('');

  filtered = computed(() =>
    this.query().trim() === ''
      ? this._options()
      : this._options().filter(o =>
          o.label.toLowerCase().includes(this.query().toLowerCase()) ||
          (o.sublabel ?? '').toLowerCase().includes(this.query().toLowerCase())
        )
  );

  selectedLabel = computed(() => {
    const v = this._value();
    if (v == null) return null;
    return this._options().find(o => o.value == v)?.label ?? null;
  });

  // Exposé au template pour que la surbrillance de l'option sélectionnée soit réactive
  currentValue = computed(() => this._value());

  ngOnChanges(changes: SimpleChanges) {
    if (changes['options']) this._options.set(changes['options'].currentValue ?? []);
    if (changes['value'])   this._value.set(changes['value'].currentValue ?? null);
  }

  toggleOpen() { this.open.update(v => !v); if (this.open()) this.query.set(''); }

  select(v: any) {
    this.valueChange.emit(v);
    this._value.set(v);
    this.open.set(false);
    this.query.set('');
  }

  clearSelection(e: Event) {
    e.stopPropagation();
    this._value.set(null);
    this.valueChange.emit(null);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(e: MouseEvent) {
    if (!this.el.nativeElement.contains(e.target)) this.open.set(false);
  }
}
