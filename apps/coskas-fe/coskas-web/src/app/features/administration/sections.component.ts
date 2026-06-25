import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../shared/services/toast.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { Section, TypeSection } from '../../core/models';

@Component({
  selector: 'app-sections',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ModalComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="animate-fade-in space-y-5">

      <!-- En-tête -->
      <div class="flex items-start justify-between gap-4">
        <div>
          <h1 class="page-title">Sections</h1>
          <p class="page-subtitle">Structure organisationnelle COSKAS — Nationale · Régionale · Locale</p>
        </div>
        <button (click)="openCreate()" class="btn-primary shrink-0">
          <svg class="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          Nouvelle section
        </button>
      </div>

      <!-- Groupes par type -->
        @for (groupe of groupes(); track groupe.type) {
          <div class="space-y-2">
            <!-- Titre de groupe -->
            <div class="flex items-center gap-3">
              <span class="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full"
                    [ngClass]="badgeType(groupe.type)">
                {{ groupe.type }}
              </span>
              <span class="text-xs text-coskas-muted">{{ groupe.sections.length }} section(s)</span>
              <div class="flex-1 h-px bg-gray-100"></div>
            </div>

            <!-- Cards sections -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              @for (s of groupe.sections; track s.id) {
                <div class="card p-4 flex flex-col gap-3"
                     [ngClass]="{ 'opacity-60': !s.actif }">
                  <div class="flex items-start justify-between">
                    <div>
                      <p class="font-semibold text-coskas-dark text-sm">{{ s.nom }}</p>
                      <p class="text-xs text-coskas-muted font-mono mt-0.5">{{ s.code }}</p>
                    </div>
                    <button (click)="toggleActif(s)"
                            class="text-xs font-medium px-2 py-0.5 rounded-full shrink-0 transition-colors"
                            [ngClass]="s.actif
                              ? 'bg-green-100 text-coskas-green hover:bg-red-50 hover:text-red-600'
                              : 'bg-gray-100 text-gray-500 hover:bg-green-50 hover:text-coskas-green'">
                      {{ s.actif ? 'Actif' : 'Inactif' }}
                    </button>
                  </div>

                  <div class="flex items-center justify-between text-xs text-coskas-muted">
                    @if (s.region) {
                      <span class="flex items-center gap-1">
                        <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fill-rule="evenodd"
                                d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9z"
                                clip-rule="evenodd"/>
                        </svg>
                        {{ s.region }}
                      </span>
                    }
                    @if (s.parentNom) {
                      <span class="text-coskas-muted/70">↳ {{ s.parentNom }}</span>
                    }
                  </div>

                  <div class="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent"></div>

                  <button (click)="openEdit(s)" title="Modifier la section"
                          class="p-1.5 rounded-md text-coskas-muted hover:bg-coskas-green/10 hover:text-coskas-green transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                    </svg>
                  </button>
                </div>
              }
            </div>
          </div>
        }

        @if (sections().length === 0) {
          <app-empty-state
            title="Aucune section configurée"
            subtitle="Commencez par créer la section nationale."
            iconPath="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z">
            <button (click)="openCreate()" class="btn-primary mt-4 text-sm">Créer la première section</button>
          </app-empty-state>
        }
    </div>

    <!-- ══ Modal : créer / modifier ═══════════════════════════════ -->
    <app-modal [open]="showForm()" [title]="editTarget() ? 'Modifier la section' : 'Nouvelle section'"
               size="md" (closed)="showForm.set(false)">
      <form [formGroup]="form" (ngSubmit)="soumettre()" class="space-y-4">

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="form-label">Code <span class="text-red-500">*</span></label>
            <input formControlName="code" class="form-input font-mono uppercase"
                   placeholder="Ex : SN-DK-01"/>
            @if (fieldError('code')) { <p class="form-error">Champ requis</p> }
          </div>
          <div>
            <label class="form-label">Type <span class="text-red-500">*</span></label>
            <select formControlName="type" class="form-input" (change)="onTypeChange()">
              <option value="NATIONALE">NATIONALE</option>
              <option value="REGIONALE">RÉGIONALE</option>
              <option value="LOCALE">LOCALE</option>
            </select>
          </div>

          <div class="col-span-2">
            <label class="form-label">Nom <span class="text-red-500">*</span></label>
            <input formControlName="nom" class="form-input" placeholder="Ex : Section de Dakar"/>
            @if (fieldError('nom')) { <p class="form-error">Champ requis</p> }
          </div>

          @if (form.get('type')?.value !== 'NATIONALE') {
            <div class="col-span-2">
              <label class="form-label">Région</label>
              <input formControlName="region" class="form-input" placeholder="Ex : Dakar"/>
            </div>
            <div class="col-span-2">
              <label class="form-label">Section parente</label>
              <select formControlName="parentId" class="form-input">
                <option [value]="null">— Aucune —</option>
                @for (s of sectionsParentes(); track s.id) {
                  <option [value]="s.id">{{ s.nom }} ({{ s.type }})</option>
                }
              </select>
            </div>
          }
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
export class SectionsComponent implements OnInit {
  sections    = signal<Section[]>([]);
  loading     = signal(true);
  saving      = signal(false);
  showForm    = signal(false);
  editTarget  = signal<Section | null>(null);
  formType    = signal<TypeSection>('LOCALE');
  form!: FormGroup;

  ordreTypes: TypeSection[] = ['NATIONALE', 'REGIONALE', 'LOCALE'];

  groupes = computed(() =>
    this.ordreTypes
      .map(type => ({ type, sections: this.sections().filter(s => s.type === type) }))
      .filter(g => g.sections.length > 0)
  );

  sectionsParentes = computed(() => {
    const type = this.formType();
    if (type === 'REGIONALE') return this.sections().filter(s => s.type === 'NATIONALE');
    if (type === 'LOCALE')    return this.sections().filter(s => s.type === 'REGIONALE' || s.type === 'NATIONALE');
    return [];
  });

  constructor(
    private api: ApiService,
    private toast: ToastService,
    private fb: FormBuilder,
  ) {}

  ngOnInit() {
    this.initForm();
    this.charger();
  }

  charger() {
    this.loading.set(true);
    this.api.getSectionsAll().subscribe({
      next: s => { this.sections.set(s); this.loading.set(false); },
      error: () => { this.toast.error('Erreur chargement.'); this.loading.set(false); },
    });
  }

  initForm() {
    this.form = this.fb.group({
      code:     ['', Validators.required],
      nom:      ['', Validators.required],
      type:     ['LOCALE'],
      region:   [''],
      parentId: [null],
    });
  }

  openCreate() {
    this.editTarget.set(null);
    this.form.reset({ code: '', nom: '', type: 'LOCALE', region: '', parentId: null });
    this.formType.set('LOCALE');
    this.showForm.set(true);
  }

  openEdit(s: Section) {
    this.editTarget.set(s);
    this.form.reset({
      code:     s.code,
      nom:      s.nom,
      type:     s.type,
      region:   s.region ?? '',
      parentId: s.parentId ?? null,
    });
    this.formType.set(s.type);
    this.showForm.set(true);
  }

  onTypeChange() {
    const type = this.form.get('type')!.value as TypeSection;
    this.formType.set(type);
    if (type === 'NATIONALE') {
      this.form.patchValue({ parentId: null, region: '' });
    }
  }

  soumettre() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const et = this.editTarget();
    const req = et
      ? this.api.updateSection(et.id, this.form.value)
      : this.api.createSection(this.form.value);
    req.subscribe({
      next: () => { this.saving.set(false); this.showForm.set(false); this.toast.success(et ? 'Section mise à jour.' : 'Section créée.'); this.charger(); },
      error: () => { this.saving.set(false); this.toast.error('Erreur lors de l\'enregistrement.'); },
    });
  }

  toggleActif(s: Section) {
    this.api.toggleSection(s.id).subscribe({
      next: () => this.charger(),
      error: () => this.toast.error('Erreur.'),
    });
  }

  fieldError(f: string) { const c = this.form.get(f); return c?.invalid && (c.dirty || c.touched); }

  badgeType(t: TypeSection) {
    return {
      NATIONALE: 'bg-coskas-dark text-white',
      REGIONALE: 'bg-coskas-green/10 text-coskas-green',
      LOCALE:    'bg-gray-100 text-gray-600',
    }[t];
  }
}
