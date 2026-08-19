import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { telephoneValidator } from '../../core/validators/phone.validator';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';
import { Membre, Page, StatutMembre, Section, CategorieMembre } from '../../core/models';
import { ModalComponent } from '../../shared/components/modal.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { SearchableSelectComponent, SelectOption } from '../../shared/components/searchable-select.component';

@Component({
  selector: 'app-membres',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ModalComponent, PaginationComponent, LoadingSpinnerComponent, EmptyStateComponent, SearchableSelectComponent],
  template: `
    <div class="space-y-5 animate-fade-in">

      <!-- En-tête -->
      <div class="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div class="page-header mb-0">
          <h1 class="page-title">Membres</h1>
          <p class="page-subtitle">
            {{ page()?.totalElements | number }} membres enregistrés
          </p>
        </div>
        @if (auth.canGererMembres()) {
          <div class="flex items-center gap-2">
            @if (auth.canManage()) {
              <button class="btn-outline btn-sm" (click)="showImport.set(true)">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/>
                </svg>
                Importer Excel
              </button>
            }
            <button class="btn-primary btn-sm" (click)="openCreate()">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
              </svg>
              Ajouter
            </button>
          </div>
        }
      </div>

      <!-- Barre de recherche + filtres -->
      <div class="card !p-4">
        <div class="flex flex-col sm:flex-row gap-3">
          <div class="relative flex-1">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                 fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/>
            </svg>
            <input type="search" [formControl]="search"
                   placeholder="Rechercher par nom, prénom ou téléphone…"
                   class="form-input !pl-9">
          </div>
          <select [formControl]="statutFilter" class="form-input sm:w-44">
            <option value="">Tous les statuts</option>
            <option value="ACTIF">Actifs</option>
            <option value="INACTIF">Inactifs</option>
            <option value="SUSPENDU">Suspendus</option>
          </select>
          @if (showSectionFilter()) {
            <div class="sm:w-56">
              <app-searchable-select
                [options]="sectionOpts()"
                [value]="sectionFilter.value ? +sectionFilter.value : null"
                [allowEmpty]="true"
                emptyLabel="Toutes les sections"
                (valueChange)="sectionFilter.setValue($event != null ? $event.toString() : '')">
              </app-searchable-select>
            </div>
          }
        </div>
      </div>

      <!-- Tableau -->
      <div class="card !p-0 overflow-hidden">
        @if (membres().length === 0) {
          <app-empty-state
            [wrapped]="false"
            title="Aucun membre trouvé"
            subtitle="Ajoutez ou importez des membres pour commencer."
            iconPath="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
        } @else {
          <div class="table-wrapper !rounded-none !border-0">
            <table class="table">
              <thead>
                <tr>
                  <th>Membre</th>
                  <th>Téléphone</th>
                  <th>Section</th>
                  <th>Adhésion</th>
                  <th>Statut</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (m of membres(); track m.id) {
                  <tr class="group">
                    <td>
                      <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                             [ngClass]="avatarClass(m.prenom)">
                          <span class="text-white text-xs font-bold">
                            {{ m.prenom[0] }}{{ m.nom[0] }}
                          </span>
                        </div>
                        <div>
                          <p class="font-semibold text-coskas-dark">{{ m.prenom }} {{ m.nom }}</p>
                          @if (m.email) {
                            <p class="text-xs text-coskas-muted">{{ m.email }}</p>
                          }
                        </div>
                      </div>
                    </td>
                    <td class="font-mono text-sm">{{ m.telephone }}</td>
                    <td class="text-sm">{{ m.sectionNom }}</td>
                    <td class="text-sm text-coskas-muted">
                      {{ m.dateAdhesion | date:'dd/MM/yyyy' }}
                    </td>
                    <td>
                      <span [class]="statutClass(m.statut)">{{ m.statut }}</span>
                    </td>
                    <td class="text-right">
                      <div class="flex items-center justify-end gap-1">
                        <button type="button" class="btn-ghost btn-sm !px-2" (click)="voirMembre(m)" title="Voir le détail">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                          </svg>
                        </button>
                        @if (auth.canGererMembres()) {
                          <button type="button" class="btn-ghost btn-sm !px-2" (click)="editMembre(m)" title="Modifier">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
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

          <!-- Pagination -->
          <div class="px-4 border-t border-gray-100">
            <app-pagination
              [page]="currentPage()"
              [totalPages]="page()?.totalPages ?? 0"
              [totalElements]="page()?.totalElements ?? 0"
              [pageSize]="pageSize()"
              (pageChange)="changePage($event)"
              (sizeChange)="changeSize($event)"/>
          </div>
        }
      </div>
    </div>

    <!-- ══ Modal : détail membre ══════════════════════════════════ -->
    <app-modal [open]="showDetail()" title="Fiche membre" size="md" (closed)="showDetail.set(false)">
      @if (membreSelectionne()) {
        <div class="space-y-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-full flex items-center justify-center shrink-0"
                 [ngClass]="avatarClass(membreSelectionne()!.prenom)">
              <span class="text-white text-lg font-bold">
                {{ membreSelectionne()!.prenom[0] }}{{ membreSelectionne()!.nom[0] }}
              </span>
            </div>
            <div>
              <h3 class="text-lg font-semibold text-coskas-dark">{{ membreSelectionne()!.prenom }} {{ membreSelectionne()!.nom }}</h3>
              <span [class]="statutClass(membreSelectionne()!.statut)">{{ membreSelectionne()!.statut }}</span>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3 text-sm">
            <div class="bg-gray-50 rounded-lg px-4 py-3">
              <p class="text-xs text-coskas-muted mb-0.5">Téléphone</p>
              <p class="font-medium font-mono">{{ membreSelectionne()!.telephone }}</p>
            </div>
            <div class="bg-gray-50 rounded-lg px-4 py-3">
              <p class="text-xs text-coskas-muted mb-0.5">Email</p>
              <p class="font-medium">{{ membreSelectionne()!.email || '—' }}</p>
            </div>
            <div class="bg-gray-50 rounded-lg px-4 py-3">
              <p class="text-xs text-coskas-muted mb-0.5">Section</p>
              <p class="font-medium">{{ membreSelectionne()!.sectionNom || '—' }}</p>
            </div>
            <div class="bg-gray-50 rounded-lg px-4 py-3">
              <p class="text-xs text-coskas-muted mb-0.5">Date d'adhésion</p>
              <p class="font-medium">{{ membreSelectionne()!.dateAdhesion | date:'dd/MM/yyyy' }}</p>
            </div>
          </div>
          @if (auth.canGererMembres()) {
            <div class="flex justify-end pt-2 border-t border-gray-100">
              <button type="button" class="btn-primary btn-sm" (click)="showDetail.set(false); editMembre(membreSelectionne()!)">
                Modifier
              </button>
            </div>
          }
        </div>
      }
    </app-modal>

    <!-- ══ Modal : créer membre ════════════════════════════════════ -->
    <app-modal [open]="showCreate()" title="Ajouter un membre" size="lg" (closed)="showCreate.set(false)">
      <form [formGroup]="createForm" (ngSubmit)="soumettreCreate()" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="form-label">Nom <span class="text-red-500">*</span></label>
            <input formControlName="nom" class="form-input" placeholder="Nom de famille"/>
            @if (createForm.get('nom')?.invalid && createForm.get('nom')?.touched) {
              <p class="form-error">Champ requis</p>
            }
          </div>
          <div>
            <label class="form-label">Prénom <span class="text-red-500">*</span></label>
            <input formControlName="prenom" class="form-input" placeholder="Prénom"/>
            @if (createForm.get('prenom')?.invalid && createForm.get('prenom')?.touched) {
              <p class="form-error">Champ requis</p>
            }
          </div>
          <div>
            <label class="form-label">Téléphone <span class="text-red-500">*</span></label>
            <input formControlName="telephone" class="form-input" placeholder="7XXXXXXXX"/>
            @if (createForm.get('telephone')?.touched && createForm.get('telephone')?.errors?.['required']) {
              <p class="form-error">Champ requis</p>
            }
            @if (createForm.get('telephone')?.touched && createForm.get('telephone')?.errors?.['telephone']) {
              <p class="form-error">Format invalide. Exemple : 77 000 00 00</p>
            }
          </div>
          <div>
            <label class="form-label">Email</label>
            <input formControlName="email" type="email" class="form-input" placeholder="email@exemple.com"/>
          </div>
          <div>
            <label class="form-label">Section <span class="text-red-500">*</span></label>
            <!-- Si l'utilisateur est scopé, la section est verrouillée sur la sienne -->
            @if (auth.sectionId()) {
              <input [value]="sectionScopeeNom()" class="form-input bg-gray-50 cursor-not-allowed" readonly/>
            } @else {
              <app-searchable-select
                [options]="sectionOpts()"
                [value]="createForm.get('sectionId')?.value"
                placeholder="— Sélectionnez —"
                (valueChange)="createForm.get('sectionId')?.setValue($event)">
              </app-searchable-select>
            }
            @if (createForm.get('sectionId')?.invalid && createForm.get('sectionId')?.touched) {
              <p class="form-error">Section requise</p>
            }
          </div>
          <div>
            <label class="form-label">Statut</label>
            <select formControlName="statut" class="form-input">
              <option value="ACTIF">Actif</option>
              <option value="INACTIF">Inactif</option>
              <option value="SUSPENDU">Suspendu</option>
            </select>
          </div>
          <div>
            <label class="form-label">Date d'adhésion</label>
            <input type="date" formControlName="dateAdhesion" class="form-input"/>
          </div>
          <div class="col-span-2">
            <label class="form-label">Adresse</label>
            <input formControlName="adresse" class="form-input" placeholder="Adresse (optionnelle)"/>
          </div>
        </div>
        <div class="flex justify-end gap-3 pt-3 border-t border-gray-100">
          <button type="button" class="btn-outline" (click)="showCreate.set(false)">Annuler</button>
          <button type="submit" class="btn-primary" [disabled]="saving()">
            @if (saving()) {
              <svg class="w-4 h-4 mr-2 animate-spin inline" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
            }
            Créer le membre
          </button>
        </div>
      </form>
    </app-modal>

    <!-- ══ Modal : édition membre ══════════════════════════════════ -->
    <app-modal [open]="showEdit()" title="Modifier le membre" size="lg" (closed)="showEdit.set(false)">
      <form [formGroup]="editForm" (ngSubmit)="soumettreEdit()" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="form-label">Nom <span class="text-red-500">*</span></label>
            <input formControlName="nom" class="form-input" placeholder="Nom de famille"/>
            @if (editForm.get('nom')?.invalid && editForm.get('nom')?.touched) {
              <p class="form-error">Champ requis</p>
            }
          </div>
          <div>
            <label class="form-label">Prénom <span class="text-red-500">*</span></label>
            <input formControlName="prenom" class="form-input" placeholder="Prénom"/>
            @if (editForm.get('prenom')?.invalid && editForm.get('prenom')?.touched) {
              <p class="form-error">Champ requis</p>
            }
          </div>
          <div>
            <label class="form-label">Téléphone <span class="text-red-500">*</span></label>
            <input formControlName="telephone" class="form-input" placeholder="7XXXXXXXX"/>
            @if (editForm.get('telephone')?.touched && editForm.get('telephone')?.errors?.['required']) {
              <p class="form-error">Champ requis</p>
            }
            @if (editForm.get('telephone')?.touched && editForm.get('telephone')?.errors?.['telephone']) {
              <p class="form-error">Format invalide. Exemple : 77 000 00 00</p>
            }
          </div>
          <div>
            <label class="form-label">Email</label>
            <input formControlName="email" type="email" class="form-input" placeholder="email@exemple.com"/>
          </div>
          <div>
            <label class="form-label">Section <span class="text-red-500">*</span></label>
            @if (auth.sectionId()) {
              <input [value]="sectionScopeeNom()" class="form-input bg-gray-50 cursor-not-allowed" readonly/>
            } @else {
              <app-searchable-select
                [options]="sectionOpts()"
                [value]="editForm.get('sectionId')?.value"
                placeholder="— Sélectionnez —"
                (valueChange)="editForm.get('sectionId')?.setValue($event)">
              </app-searchable-select>
            }
            @if (editForm.get('sectionId')?.invalid && editForm.get('sectionId')?.touched) {
              <p class="form-error">Section requise</p>
            }
          </div>
          <div>
            <label class="form-label">Statut</label>
            <select formControlName="statut" class="form-input">
              <option value="ACTIF">Actif</option>
              <option value="INACTIF">Inactif</option>
              <option value="SUSPENDU">Suspendu</option>
            </select>
          </div>
          <div>
            <label class="form-label">Date d'adhésion</label>
            <input type="date" formControlName="dateAdhesion" class="form-input"/>
          </div>
          <div class="col-span-2">
            <label class="form-label">Adresse</label>
            <input formControlName="adresse" class="form-input" placeholder="Adresse (optionnelle)"/>
          </div>
        </div>
        <div class="flex justify-end gap-3 pt-3 border-t border-gray-100">
          <button type="button" class="btn-outline" (click)="showEdit.set(false)">Annuler</button>
          <button type="submit" class="btn-primary" [disabled]="saving()">
            @if (saving()) {
              <svg class="w-4 h-4 mr-2 animate-spin inline" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
            }
            Enregistrer
          </button>
        </div>
      </form>
    </app-modal>

    <!-- ══ Modal : import Excel ══════════════════════════════════ -->
    <app-modal [open]="showImport()" title="Importer des membres" size="sm" (closed)="showImport.set(false)">
      <div class="space-y-4">
        <p class="text-sm text-coskas-muted leading-relaxed">
          Préparez un fichier Excel avec 4 colonnes : <strong>Nom, Prénom, Téléphone, Email</strong>.
          Choisissez ensuite la section qui s'appliquera à tous les membres importés.
        </p>

        <div>
          <label class="form-label">Section <span class="text-red-500">*</span></label>
          <app-searchable-select
            [options]="sectionOpts()"
            [value]="importSectionId"
            placeholder="— Sélectionnez une section —"
            (valueChange)="importSectionId = $event">
          </app-searchable-select>
        </div>

        <div>
          <label class="form-label">Fichier Excel <span class="text-red-500">*</span></label>
          <label class="flex items-center gap-3 px-4 py-3 border border-dashed border-gray-300
                        hover:border-coskas-green hover:bg-coskas-light transition-colors cursor-pointer">
            <svg class="w-5 h-5 text-coskas-muted flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
            <span class="text-sm text-coskas-muted flex-1">
              {{ importFile ? importFile.name : 'Cliquez pour sélectionner un fichier .xlsx' }}
            </span>
            <input type="file" accept=".xlsx,.xls" class="hidden" (change)="onFileSelected($event)"/>
          </label>
        </div>

        <div class="flex items-center justify-between pt-2 border-t border-gray-100">
          <button class="text-xs text-coskas-muted hover:text-coskas-dark flex items-center gap-1.5 transition-colors"
                  (click)="telechargerModele()">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
            </svg>
            Télécharger le modèle
          </button>
          <div class="flex gap-2">
            <button class="btn-outline btn-sm" (click)="showImport.set(false)">Annuler</button>
            <button class="btn-primary btn-sm" (click)="lancerImport()"
                    [disabled]="!importSectionId || !importFile || saving()">
              @if (saving()) {
                <svg class="w-4 h-4 mr-1.5 animate-spin inline" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
              }
              Importer
            </button>
          </div>
        </div>
      </div>
    </app-modal>
  `,
})
export class MembresComponent implements OnInit {
  search         = new FormControl('');
  statutFilter   = new FormControl('');
  sectionFilter  = new FormControl('');
  page           = signal<Page<Membre> | null>(null);
  membres        = signal<Membre[]>([]);
  loading        = signal(true);
  saving         = signal(false);
  currentPage    = signal(0);
  pageSize       = signal(20);

  showDetail        = signal(false);
  showCreate        = signal(false);
  showEdit          = signal(false);
  showImport        = signal(false);
  membreSelectionne = signal<Membre | null>(null);
  sections          = signal<Section[]>([]);
  accessibleSections = signal<Section[]>([]);
  categories        = signal<CategorieMembre[]>([]);

  regionalesOpt  = computed(() => this.accessibleSections().filter(s => s.type === 'REGIONALE'));
  localesOpt     = computed(() => this.accessibleSections().filter(s => s.type === 'LOCALE'));
  showSectionFilter = computed(() => this.accessibleSections().length > 1);

  sectionOpts = computed<SelectOption[]>(() =>
    this.accessibleSections().map(s => ({
      value: s.id,
      label: s.nom,
      sublabel: s.type === 'REGIONALE' ? 'Région' : s.type === 'NATIONALE' ? 'Nationale' : 'Locale',
    }))
  );

  /** Nom affiché pour la section verrouillée (utilisateur scopé) */
  sectionScopeeNom = computed(() => {
    const sid = this.auth.sectionId();
    if (!sid) return '';
    return this.accessibleSections().find(s => s.id === sid)?.nom ?? `Section #${sid}`;
  });

  importSectionId   : number | null = null;
  importCategorieId : number | null = null;
  importFile        : File | null = null;

  createForm!: FormGroup;
  editForm!: FormGroup;

  constructor(
    readonly auth: AuthService,
    private api: ApiService,
    private toast: ToastService,
    private fb: FormBuilder,
  ) {}

  ngOnInit() {
    this.createForm = this.fb.group({
      nom:         ['', Validators.required],
      prenom:      ['', Validators.required],
      telephone:   ['', [Validators.required, telephoneValidator()]],
      email:       [''],
      adresse:     [''],
      sectionId:   [null, Validators.required],
      categorieId: [null],
      statut:      ['ACTIF'],
      dateAdhesion:[''],
    });
    this.editForm = this.fb.group({
      nom:         ['', Validators.required],
      prenom:      ['', Validators.required],
      telephone:   ['', [Validators.required, telephoneValidator()]],
      email:       [''],
      adresse:     [''],
      sectionId:   [null, Validators.required],
      categorieId: [null],
      statut:      ['ACTIF'],
      dateAdhesion:[''],
    });
    this.load();
    this.api.getSections().subscribe(s => this.sections.set(s));
    this.api.getAccessibleSections().subscribe(s => {
      this.accessibleSections.set(s);
      // Si section scopée : pré-remplir la section dans le formulaire de création
      const sid = this.auth.sectionId();
      if (sid) {
        this.createForm.patchValue({ sectionId: sid });
        this.importSectionId = sid;
      }
    });
    this.api.getCategories().subscribe(c => this.categories.set(c));
    this.search.valueChanges.pipe(debounceTime(350), distinctUntilChanged()).subscribe(() => {
      this.currentPage.set(0);
      this.load();
    });
    this.statutFilter.valueChanges.subscribe(() => { this.currentPage.set(0); this.load(); });
    this.sectionFilter.valueChanges.subscribe(() => { this.currentPage.set(0); this.load(); });
  }

  load() {
    this.loading.set(true);
    const statut = this.statutFilter.value || undefined;
    const sectionId = this.sectionFilter.value ? +this.sectionFilter.value : undefined;
    this.api.getMembres(this.currentPage(), this.pageSize(), this.search.value || undefined, statut, sectionId).subscribe({
      next: p => { this.page.set(p); this.membres.set(p.content); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  changePage(n: number) { this.currentPage.set(n); this.load(); }
  changeSize(s: number) { this.pageSize.set(s); this.currentPage.set(0); this.load(); }

  openCreate() {
    this.createForm.reset({
      nom: '', prenom: '', telephone: '', email: '', adresse: '',
      sectionId: this.auth.sectionId() ?? null,
      categorieId: null, statut: 'ACTIF', dateAdhesion: '',
    });
    this.showCreate.set(true);
  }

  soumettreCreate() {
    if (this.createForm.invalid) { this.createForm.markAllAsTouched(); return; }
    this.saving.set(true);
    this.api.createMembre(this.createForm.value).subscribe({
      next: () => {
        this.saving.set(false);
        this.showCreate.set(false);
        this.toast.success('Membre créé avec succès.');
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(err?.error?.message ?? 'Erreur lors de la création.');
      },
    });
  }

  voirMembre(m: Membre) {
    this.membreSelectionne.set(m);
    this.showDetail.set(true);
  }

  editMembre(m: Membre) {
    this.membreSelectionne.set(m);
    this.editForm.patchValue({
      nom:         m.nom,
      prenom:      m.prenom,
      telephone:   m.telephone,
      email:       m.email ?? '',
      adresse:     m.adresse ?? '',
      sectionId:   m.sectionId   ?? null,
      categorieId: m.categorieId ?? null,
      statut:      m.statut,
      dateAdhesion:m.dateAdhesion ?? '',
    });
    this.showEdit.set(true);
  }

  soumettreEdit() {
    if (this.editForm.invalid) { this.editForm.markAllAsTouched(); return; }
    const m = this.membreSelectionne();
    if (!m) return;
    this.saving.set(true);
    this.api.updateMembre(m.id, this.editForm.value).subscribe({
      next: () => {
        this.saving.set(false);
        this.showEdit.set(false);
        this.toast.success('Membre mis à jour.');
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(err?.error?.message ?? 'Erreur lors de la modification.');
      },
    });
  }

  onFileSelected(event: Event) {
    this.importFile = (event.target as HTMLInputElement).files?.[0] ?? null;
  }

  lancerImport() {
    if (!this.importFile || !this.importSectionId) return;
    this.saving.set(true);
    this.api.importMembres(this.importFile, this.importSectionId, this.importCategorieId).subscribe({
      next: r => {
        this.saving.set(false);
        this.showImport.set(false);
        this.importFile = null;
        this.importSectionId = null;
        this.importCategorieId = null;
        if (r.erreurs?.length) console.warn('Erreurs import:', r.erreurs);
        const msg = `${r.importes} membre(s) importé(s).` +
          (r.erreurs?.length ? ` ${r.erreurs.length} ligne(s) ignorée(s).` : '');
        this.toast.success(msg);
        this.load();
      },
      error: () => { this.saving.set(false); this.toast.error('Erreur lors de l\'import.'); },
    });
  }

  telechargerModele() {
    this.api.downloadMembreTemplate().subscribe(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'template-membres.xlsx';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  statutClass(s: StatutMembre) {
    const map: Record<StatutMembre, string> = {
      ACTIF:    'badge badge-green',
      INACTIF:  'badge badge-gray',
      SUSPENDU: 'badge badge-red',
    };
    return map[s];
  }

  avatarClass(prenom: string): string {
    const COLORS = [
      'bg-coskas-green',
      'bg-teal-600',
      'bg-blue-600',
      'bg-violet-600',
      'bg-cyan-700',
    ];
    return COLORS[(prenom?.toUpperCase().charCodeAt(0) ?? 65) % COLORS.length];
  }
}
