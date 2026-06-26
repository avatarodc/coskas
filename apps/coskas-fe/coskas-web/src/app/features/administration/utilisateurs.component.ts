import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormControl, Validators, FormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, switchMap, of } from 'rxjs';
import { Page } from '../../core/models';
import { telephoneValidator } from '../../core/validators/phone.validator';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../shared/services/toast.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { SearchableSelectComponent, SelectOption } from '../../shared/components/searchable-select.component';
import { User, Section, RoleUser, Membre } from '../../core/models';

@Component({
  selector: 'app-utilisateurs',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ModalComponent, LoadingSpinnerComponent,
            EmptyStateComponent, PaginationComponent, SearchableSelectComponent],
  template: `
    <div class="animate-fade-in space-y-5">

      <!-- En-tête -->
      <div class="flex items-start justify-between gap-4">
        <div>
          <h1 class="page-title">Utilisateurs</h1>
          <p class="page-subtitle">
            @if (auth.hasRole('ADMIN_SECTION')) {
              Comptes MEMBRE de votre section
            } @else if (auth.hasRole('ADMIN_REGIONAL')) {
              Comptes MEMBRE de votre région
            } @else if (auth.hasRole('SUPERVISEUR') && auth.sectionId()) {
              Comptes de votre section
            } @else {
              Comptes système et droits d'accès
            }
          </p>
        </div>
        <button (click)="openCreate()" class="btn-primary shrink-0">
          <svg class="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
          </svg>
          Nouvel utilisateur
        </button>
      </div>

      <!-- Barre recherche + filtres rôles -->
      <div class="flex flex-col sm:flex-row gap-3">
        <!-- Recherche -->
        <div class="relative flex-1">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </span>
          <input [formControl]="searchCtrl" type="search"
                 placeholder="Rechercher par téléphone ou email…"
                 class="form-input !pl-9 w-full">
        </div>
        <!-- Filtres rôles (ADMIN national uniquement — les admins scopés voient uniquement les MEMBRE) -->
        @if (auth.hasRole('ADMIN')) {
          <div class="flex flex-wrap gap-2">
            @for (r of filtresRole; track r.value) {
              <button (click)="filtreRole.set(r.value); page.set(0); charger()"
                      class="px-3 py-1.5 rounded-full text-sm font-medium border transition-all"
                      [ngClass]="filtreRole() === r.value
                        ? 'bg-coskas-dark text-white border-coskas-dark'
                        : 'bg-white text-coskas-muted border-gray-200 hover:border-coskas-green'">
                {{ r.label }}
              </button>
            }
          </div>
        }
      </div>

      <!-- Table -->
      @if (utilisateurs().length === 0) {
        <app-empty-state
          title="Aucun utilisateur trouvé"
          subtitle="Créez des comptes pour permettre l'accès à l'application."
          iconPath="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z">
          <button (click)="openCreate()" class="btn-primary mt-4 text-sm">Créer le premier compte</button>
        </app-empty-state>
      } @else {
        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>Compte</th>
                <th>Rôle</th>
                <th class="hidden md:table-cell">Membre lié</th>
                <th class="hidden lg:table-cell">Section de gestion</th>
                <th class="text-center">Statut</th>
                @if (auth.canGererUtilisateurs()) {
                  <th class="text-right">Actions</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (u of utilisateurs(); track u.id) {
                <tr class="hover:bg-gray-50/40 transition-colors"
                    [ngClass]="{ 'opacity-60': !u.actif }">
                  <td>
                    <div class="flex items-center gap-2.5">
                      <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                           [ngClass]="avatarColor(u.role)">
                        {{ ((u.membreNom ?? u.telephone) || '?')[0].toUpperCase() }}
                      </div>
                      <div>
                        <p class="text-sm font-medium text-coskas-dark font-mono">{{ u.telephone }}</p>
                        @if (u.email) {
                          <p class="text-xs text-coskas-muted">{{ u.email }}</p>
                        }
                        @if (u.id === auth.userId()) {
                          <span class="text-[10px] text-coskas-green font-semibold">● Vous</span>
                        }
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full"
                          [ngClass]="badgeRole(u.role)">
                      {{ u.role }}
                    </span>
                  </td>
                  <td class="hidden md:table-cell">
                    @if (u.membreNom) {
                      <span class="text-sm text-coskas-dark">{{ u.membreNom }}</span>
                    } @else if (u.membreId) {
                      <span class="text-sm text-coskas-muted font-mono">#{{ u.membreId }}</span>
                    } @else {
                      <span class="text-xs text-coskas-muted">—</span>
                    }
                  </td>
                  <td class="hidden lg:table-cell">
                    @if (u.gestionSectionNom) {
                      <span class="text-xs text-coskas-muted flex items-center gap-1">
                        <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fill-rule="evenodd"
                                d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9z"
                                clip-rule="evenodd"/>
                        </svg>
                        {{ u.gestionSectionNom }}
                      </span>
                    } @else {
                      <span class="text-xs text-coskas-green font-medium">National</span>
                    }
                  </td>
                  <td class="text-center">
                    <button (click)="auth.canGererUtilisateurs() && u.id !== auth.userId() ? toggleActif(u) : null"
                            [disabled]="u.id === auth.userId() || !auth.canGererUtilisateurs()"
                            class="text-xs font-medium px-2.5 py-0.5 rounded-full transition-colors disabled:cursor-default"
                            [ngClass]="u.actif
                              ? 'bg-green-100 text-coskas-green ' + (auth.canGererUtilisateurs() ? 'hover:bg-red-50 hover:text-red-600' : '')
                              : 'bg-gray-100 text-gray-500 ' + (auth.canGererUtilisateurs() ? 'hover:bg-green-50 hover:text-coskas-green' : '')">
                      {{ u.actif ? 'Actif' : 'Inactif' }}
                    </button>
                  </td>
                  <td>
                    <div class="flex items-center justify-end gap-1">
                      @if (u.id !== auth.userId()) {
                        <!-- Changer le rôle -->
                        <button (click)="ouvrirChangeRole(u)"
                                class="p-1.5 rounded-lg border border-gray-200 text-coskas-muted
                                       hover:border-coskas-green hover:text-coskas-green transition-colors"
                                title="Changer le rôle">
                          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
                          </svg>
                        </button>
                        @if (auth.hasRole('ADMIN')) {
                          <!-- Supprimer -->
                          <button (click)="supprimer(u)"
                                  class="p-1.5 rounded-lg border border-gray-200 text-coskas-muted
                                         hover:border-red-300 hover:text-red-500 transition-colors"
                                  title="Supprimer">
                            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                            </svg>
                          </button>
                        }
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
          <!-- Pagination -->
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

    <!-- ══ Modal : créer utilisateur ══════════════════════════════ -->
    <app-modal [open]="showCreate()" title="Nouvel utilisateur" size="md" (closed)="fermerCreate()">
      <form [formGroup]="form" (ngSubmit)="soumettre()" class="space-y-4">

        <!-- Recherche du membre existant -->
        <div>
          <label class="form-label">
            Membre lié
            @if (estSuperviseur()) { <span class="text-red-500">*</span> }
          </label>
          <div class="relative">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
                 fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/>
            </svg>
            <input type="text" [formControl]="membreSearch"
                   [placeholder]="membreSelectionne() ? membreSelectionne()!.prenom + ' ' + membreSelectionne()!.nom : 'Rechercher par nom ou téléphone…'"
                   class="form-input !pl-9"
                   (focus)="showSuggestions.set(true)"
                   autocomplete="off"/>
            @if (membreSelectionne()) {
              <button type="button" (click)="clearMembre()"
                      class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-400 transition-colors">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
              </button>
            }
          </div>

          <!-- Suggestions -->
          @if (showSuggestions() && membresSuggestions().length > 0) {
            <div class="absolute z-50 mt-1 w-full max-w-sm bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
              @for (m of membresSuggestions(); track m.id) {
                <button type="button"
                        (click)="selectionnerMembre(m)"
                        class="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-coskas-light text-left transition-colors">
                  <div class="w-7 h-7 rounded-full bg-coskas-green/10 text-coskas-green flex items-center justify-center text-xs font-bold shrink-0">
                    {{ m.prenom[0] }}{{ m.nom[0] }}
                  </div>
                  <div>
                    <p class="text-sm font-medium text-coskas-dark">{{ m.prenom }} {{ m.nom }}</p>
                    <p class="text-xs text-coskas-muted font-mono">{{ m.telephone }}</p>
                  </div>
                </button>
              }
            </div>
          }

          @if (membreSelectionne()) {
            <div class="mt-1.5 flex items-center gap-2 text-xs text-coskas-green">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
              </svg>
              Lié à {{ membreSelectionne()!.prenom }} {{ membreSelectionne()!.nom }} — section {{ membreSelectionne()!.sectionNom }}
            </div>
          }
        </div>

        <div class="col-span-2">
          <label class="form-label">Téléphone <span class="text-red-500">*</span> <span class="text-coskas-muted font-normal">(identifiant de connexion)</span></label>
          @if (membreSelectionne()) {
            <div class="form-input bg-gray-50 cursor-not-allowed text-coskas-muted font-mono">
              {{ membreSelectionne()!.telephone }}
            </div>
          } @else {
            <input formControlName="telephone" type="tel" class="form-input font-mono"
                   placeholder="7XXXXXXXX"/>
            @if (form.get('telephone')?.touched && form.get('telephone')?.errors?.['required']) {
              <p class="form-error">Numéro requis</p>
            }
            @if (form.get('telephone')?.touched && form.get('telephone')?.errors?.['telephone']) {
              <p class="form-error">Format invalide. Exemple : 77 000 00 00</p>
            }
          }
        </div>

        <div class="col-span-2">
          <label class="form-label">Email <span class="text-coskas-muted font-normal">(optionnel — pour notifications)</span></label>
          @if (membreSelectionne()) {
            <div class="form-input bg-gray-50 cursor-not-allowed text-coskas-muted">
              {{ membreSelectionne()!.email || '—' }}
            </div>
          } @else {
            <input formControlName="email" type="email" class="form-input"
                   placeholder="email@exemple.com (optionnel)"/>
          }
        </div>

        <div class="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700">
          Un mot de passe temporaire sera généré automatiquement et envoyé par email.
          L'utilisateur devra le changer à sa première connexion.
        </div>

        <!-- Rôle -->
        <div>
          <label class="form-label">Rôle <span class="text-red-500">*</span></label>
          @if (estSuperviseur()) {
            <div class="form-input bg-gray-50 cursor-not-allowed text-coskas-muted">COLLECTEUR — Collecte terrain</div>
            <p class="text-xs text-coskas-muted mt-1">En tant que président de section, vous pouvez créer des COLLECTEUR.</p>
          } @else if (estAdminScopeRestrictif()) {
            <select formControlName="role" class="form-input">
              @for (r of rolesCreation(); track r.value) {
                <option [value]="r.value">{{ r.label }}</option>
              }
            </select>
            <p class="text-xs text-coskas-muted mt-1">
              @if (estAdminRegional()) {
                En tant qu'admin régional, vous pouvez créer des MEMBRE ou COLLECTEUR.
              } @else {
                En tant qu'admin de section, vous pouvez créer tous les rôles sauf ADMIN.
              }
            </p>
          } @else {
            <select formControlName="role" class="form-input" (change)="onRoleChange()">
              @for (r of rolesOpt; track r.value) {
                <option [value]="r.value">{{ r.label }}</option>
              }
            </select>
          }
        </div>

        <!-- Section de gestion -->
        @if (!estSuperviseur() && needsSection()) {
          <div>
            <label class="form-label">Section de gestion <span class="text-red-500">*</span></label>
            <app-searchable-select
              [options]="sectionOptions()"
              [value]="form.get('gestionSectionId')?.value"
              (valueChange)="form.patchValue({ gestionSectionId: $event })"
              [allowEmpty]="form.get('role')?.value !== 'COLLECTEUR'"
              emptyLabel="— Périmètre national —"
              placeholder="Rechercher une section…">
            </app-searchable-select>
            @if (form.get('role')?.value === 'COLLECTEUR' && !form.get('gestionSectionId')?.value) {
              <p class="form-error">La section est obligatoire pour un COLLECTEUR</p>
            }
          </div>
        }

        @if (estSuperviseur()) {
          <div>
            <label class="form-label">Section de gestion</label>
            <div class="form-input bg-gray-50 cursor-not-allowed text-coskas-muted">
              {{ sectionScopeeNom() }}
            </div>
          </div>
        }

        <div class="flex justify-end gap-3 pt-3 border-t border-gray-100">
          <button type="button" (click)="fermerCreate()" class="btn-outline">Annuler</button>
          <button type="submit" [disabled]="saving()" class="btn-primary">
            @if (saving()) {
              <svg class="w-4 h-4 mr-2 animate-spin inline" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
            }
            Créer le compte
          </button>
        </div>
      </form>
    </app-modal>

    <!-- ══ Modal : changer rôle ══════════════════════════════════════ -->
    <app-modal [open]="showChangeRole()" title="Changer le rôle" size="sm" (closed)="showChangeRole.set(false)">
      @if (userToChangeRole()) {
        <form [formGroup]="formRole" (ngSubmit)="soumettreRole()" class="space-y-4">
          <div class="bg-gray-50 rounded-lg p-3 text-sm">
            <p class="text-coskas-muted">Compte</p>
            <p class="font-mono font-medium text-coskas-dark">{{ userToChangeRole()!.telephone }}</p>
            @if (userToChangeRole()!.membreNom) {
              <p class="text-coskas-muted">{{ userToChangeRole()!.membreNom }}</p>
            }
          </div>
          <div>
            <label class="form-label">Nouveau rôle <span class="text-red-500">*</span></label>
            <select formControlName="role" class="form-input" (change)="onRoleChangeModal()">
              @for (r of rolesDisponibles(); track r.value) {
                <option [value]="r.value">{{ r.label }}</option>
              }
            </select>
          </div>
          @if (needsSectionModal()) {
            <div>
              <label class="form-label">Section de gestion <span class="text-red-500">*</span></label>
              @if (estSuperviseur()) {
                <div class="form-input bg-gray-50 cursor-not-allowed text-coskas-muted">{{ sectionScopeeNom() }}</div>
              } @else {
                <app-searchable-select
                  [options]="sectionOptions()"
                  [value]="formRole.get('gestionSectionId')?.value"
                  (valueChange)="formRole.patchValue({ gestionSectionId: $event })"
                  [allowEmpty]="true"
                  emptyLabel="— Périmètre national —"
                  placeholder="Rechercher une section…">
                </app-searchable-select>
              }
            </div>
          }
          <div class="flex justify-end gap-3 pt-3 border-t border-gray-100">
            <button type="button" class="btn-outline" (click)="showChangeRole.set(false)">Annuler</button>
            <button type="submit" class="btn-primary" [disabled]="saving()">
              @if (saving()) {
                <svg class="w-4 h-4 mr-2 animate-spin inline" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
              }
              Confirmer
            </button>
          </div>
        </form>
      }
    </app-modal>

    <!-- ══ Modal : confirmation suppression ══════════════════════════ -->
    <app-modal [open]="showDeleteConfirm()" title="Confirmer la suppression" size="sm"
               (closed)="showDeleteConfirm.set(false)">
      @if (userToDelete()) {
        <div class="space-y-4">
          <div class="flex items-start gap-3 bg-red-50 border border-red-200 rounded-lg p-4">
            <svg class="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
            </svg>
            <div>
              <p class="text-sm font-medium text-red-800">Compte à supprimer :</p>
              <p class="text-sm text-red-700 mt-0.5 font-mono">{{ userToDelete()!.email }}</p>
              <p class="text-xs text-red-600 mt-2">
                Le compte sera masqué de l'interface. Les données restent sauvegardées en base.
              </p>
            </div>
          </div>
          <div class="flex justify-end gap-3 pt-2">
            <button type="button" class="btn-outline" (click)="showDeleteConfirm.set(false)">Annuler</button>
            <button type="button" class="btn-danger" [disabled]="saving()" (click)="confirmerSuppression()">
              @if (saving()) {
                <svg class="w-4 h-4 mr-2 animate-spin inline" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
              }
              Supprimer
            </button>
          </div>
        </div>
      }
    </app-modal>
  `,
})
export class UtilisateursComponent implements OnInit {
  utilisateurs   = signal<User[]>([]);
  sections       = signal<Section[]>([]);
  loading        = signal(true);
  saving         = signal(false);
  filtreRole     = signal('TOUS');

  // ── Pagination ──────────────────────────────────────────────────
  page           = signal(0);
  pageSize       = signal(10);
  totalPages     = signal(0);
  totalElements  = signal(0);
  searchQuery    = signal('');
  searchCtrl = new FormControl('');

  // ── Options section pour SearchableSelect ───────────────────────
  sectionOptions = computed<SelectOption[]>(() =>
    this.sections().map(s => ({ value: s.id, label: s.nom, sublabel: s.type }))
  );

  showCreate         = signal(false);
  showDeleteConfirm  = signal(false);
  showChangeRole     = signal(false);
  userToDelete       = signal<User | null>(null);
  userToChangeRole   = signal<User | null>(null);
  showSuggestions    = signal(false);
  membresSuggestions = signal<Membre[]>([]);
  membreSelectionne  = signal<Membre | null>(null);

  membreSearch = new FormControl('');
  form!: FormGroup;
  formRole!: FormGroup;

  estSuperviseur   = computed(() => this.auth.hasRole('SUPERVISEUR') && !!this.auth.sectionId());
  estAdminSection  = computed(() => this.auth.hasRole('ADMIN_SECTION'));
  estAdminRegional = computed(() => this.auth.hasRole('ADMIN_REGIONAL'));
  /** Tout admin à portée restreinte (section ou région) — ne gère que les MEMBRE. */
  estAdminScopeRestrictif = computed(() => this.estAdminSection() || this.estAdminRegional());

  sectionScopeeNom = computed(() => {
    const sid = this.auth.sectionId();
    if (!sid) return '';
    return this.sections().find(s => s.id === sid)?.nom ?? `Section #${sid}`;
  });

  rolesOpt: { value: RoleUser; label: string }[] = [
    { value: 'ADMIN',          label: 'ADMIN — Administrateur national' },
    { value: 'ADMIN_REGIONAL', label: 'ADMIN_REGIONAL — Admin de région' },
    { value: 'ADMIN_SECTION',  label: 'ADMIN_SECTION — Admin de section locale' },
    { value: 'TRESORIER',      label: 'TRESORIER — Gestion financière' },
    { value: 'SUPERVISEUR',    label: 'SUPERVISEUR — Président de section' },
    { value: 'COLLECTEUR',     label: 'COLLECTEUR — Collecte terrain' },
    { value: 'MEMBRE',         label: 'MEMBRE — Accès personnel' },
  ];

  filtresRole = [
    { value: 'TOUS',           label: 'Tous' },
    { value: 'ADMIN',          label: 'Admin' },
    { value: 'ADMIN_REGIONAL', label: 'Admin Régional' },
    { value: 'ADMIN_SECTION',  label: 'Admin Section' },
    { value: 'TRESORIER',      label: 'Trésorier' },
    { value: 'SUPERVISEUR',    label: 'Superviseur' },
    { value: 'COLLECTEUR',     label: 'Collecteur' },
    { value: 'MEMBRE',         label: 'Membre' },
  ];

  needsSection = computed(() => {
    const role = this.form?.get('role')?.value;
    return role === 'COLLECTEUR' || role === 'SUPERVISEUR' || role === 'TRESORIER';
  });

  needsSectionModal = computed(() => {
    const role = this.formRole?.get('role')?.value;
    return role === 'COLLECTEUR' || role === 'SUPERVISEUR' || role === 'TRESORIER';
  });

  /** Rôles disponibles à la création selon le caller */
  rolesCreation = computed(() => {
    if (this.estAdminRegional()) {
      return this.rolesOpt.filter(r => r.value === 'MEMBRE' || r.value === 'COLLECTEUR');
    }
    if (this.estAdminSection()) {
      // Peut créer tout sauf les rôles admin
      return this.rolesOpt.filter(r => !['ADMIN', 'ADMIN_REGIONAL', 'ADMIN_SECTION'].includes(r.value));
    }
    if (this.estSuperviseur()) {
      return this.rolesOpt.filter(r => ['TRESORIER', 'COLLECTEUR', 'MEMBRE'].includes(r.value));
    }
    return this.rolesOpt;
  });

  /** Rôles disponibles dans la modal "changer rôle" selon le caller */
  rolesDisponibles = computed(() => {
    if (this.estAdminRegional()) {
      return this.rolesOpt.filter(r => ['MEMBRE', 'COLLECTEUR'].includes(r.value));
    }
    if (this.estAdminSection()) {
      return this.rolesOpt.filter(r => !['ADMIN', 'ADMIN_REGIONAL', 'ADMIN_SECTION'].includes(r.value));
    }
    if (this.estSuperviseur()) {
      return this.rolesOpt.filter(r => ['TRESORIER', 'COLLECTEUR', 'MEMBRE'].includes(r.value));
    }
    return this.rolesOpt;
  });

  constructor(
    readonly auth: AuthService,
    private api: ApiService,
    private toast: ToastService,
    private fb: FormBuilder,
  ) {}

  ngOnInit() {
    this.initForms();
    this.charger();
    this.api.getSections().subscribe(s => this.sections.set(s));

    // Recherche utilisateurs (debounce)
    this.searchCtrl.valueChanges.pipe(
      debounceTime(350),
      distinctUntilChanged(),
    ).subscribe(q => this.onSearch(q ?? ''));

    // Autocomplete membres
    this.membreSearch.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(q => {
        if (!q || q.length < 2) return of({ content: [] as Membre[], totalElements: 0, totalPages: 0 } as Page<Membre>);
        const sid = this.auth.sectionId() ?? undefined;
        return this.api.getMembres(0, 8, q, undefined, sid);
      }),
    ).subscribe((res: Page<Membre>) => {
      this.membresSuggestions.set(res.content ?? []);
      if (res.content?.length > 0) this.showSuggestions.set(true);
    });
  }

  charger() {
    this.loading.set(true);
    this.api.getUsers({ page: this.page(), size: this.pageSize(), search: this.searchQuery(), role: this.filtreRole() }).subscribe({
      next: p => {
        this.utilisateurs.set(p.content);
        this.totalPages.set(p.totalPages);
        this.totalElements.set(p.totalElements);
        this.loading.set(false);
      },
      error: () => { this.toast.error('Erreur chargement.'); this.loading.set(false); },
    });
  }

  onPage(p: number)  { this.page.set(p);       this.charger(); }
  onSize(s: number)  { this.pageSize.set(s); this.page.set(0); this.charger(); }
  onSearch(q: string){ this.searchQuery.set(q); this.page.set(0); this.charger(); }

  initForms() {
    this.form = this.fb.group({
      telephone:        ['', [Validators.required, telephoneValidator()]],
      email:            [''],
      role:             ['COLLECTEUR', Validators.required],
      gestionSectionId: [null],
      membreId:         [null],
    });
    this.formRole = this.fb.group({
      role:             ['MEMBRE', Validators.required],
      gestionSectionId: [null],
    });
  }

  openCreate() {
    this.form.reset({ role: this.estSuperviseur() ? 'COLLECTEUR' : 'COLLECTEUR' });
    this.membreSearch.reset('');
    this.membreSelectionne.set(null);
    this.membresSuggestions.set([]);
    this.showCreate.set(true);
  }

  fermerCreate() {
    this.showCreate.set(false);
    this.showSuggestions.set(false);
  }

  selectionnerMembre(m: Membre) {
    this.membreSelectionne.set(m);
    this.form.patchValue({ membreId: m.id, telephone: m.telephone, email: m.email ?? '' });
    this.membreSearch.setValue(m.prenom + ' ' + m.nom, { emitEvent: false });
    this.showSuggestions.set(false);
    this.membresSuggestions.set([]);
  }

  clearMembre() {
    this.membreSelectionne.set(null);
    this.form.patchValue({ membreId: null });
    this.membreSearch.setValue('', { emitEvent: false });
  }

  onRoleChange() {
    if (!this.needsSection()) {
      this.form.patchValue({ gestionSectionId: null });
    }
  }

  onRoleChangeModal() {
    if (!this.needsSectionModal()) {
      this.formRole.patchValue({ gestionSectionId: null });
    }
  }

  ouvrirChangeRole(u: User) {
    this.userToChangeRole.set(u);
    this.formRole.patchValue({
      role: u.role,
      gestionSectionId: u.gestionSectionId ?? null,
    });
    this.showChangeRole.set(true);
  }

  soumettreRole() {
    if (this.formRole.invalid) { this.formRole.markAllAsTouched(); return; }
    const u = this.userToChangeRole();
    if (!u) return;
    const v = this.formRole.value;
    if (this.estSuperviseur()) {
      v.gestionSectionId = this.auth.sectionId();
    }
    this.saving.set(true);
    this.api.changeUserRole(u.id, v).subscribe({
      next: () => {
        this.saving.set(false);
        this.showChangeRole.set(false);
        this.toast.success('Rôle mis à jour.');
        this.charger();
      },
      error: (e: any) => { this.saving.set(false); this.toast.error(e?.error?.message ?? 'Erreur.'); },
    });
  }

  soumettre() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.value;

    if (this.estSuperviseur()) {
      if (!v.membreId) {
        this.toast.error('Veuillez sélectionner un membre existant.');
        return;
      }
      v.gestionSectionId = this.auth.sectionId();
    } else {
      if (v.role === 'COLLECTEUR' && !v.gestionSectionId) {
        this.toast.error('Un COLLECTEUR doit avoir une section assignée.');
        return;
      }
    }

    this.saving.set(true);
    this.api.createUser(v).subscribe({
      next: () => {
        this.saving.set(false);
        this.fermerCreate();
        this.toast.success('Compte créé. L\'email avec les accès a été envoyé.');
        this.charger();
      },
      error: (e: any) => { this.saving.set(false); this.toast.error(e?.error?.message ?? 'Erreur lors de la création.'); },
    });
  }

  toggleActif(u: User) {
    this.api.toggleUser(u.id).subscribe({
      next: () => this.charger(),
      error: () => this.toast.error('Erreur.'),
    });
  }

  supprimer(u: User) {
    this.userToDelete.set(u);
    this.showDeleteConfirm.set(true);
  }

  confirmerSuppression() {
    const u = this.userToDelete();
    if (!u) return;
    this.saving.set(true);
    this.api.deleteUser(u.id).subscribe({
      next: () => {
        this.saving.set(false);
        this.showDeleteConfirm.set(false);
        this.userToDelete.set(null);
        this.toast.success('Compte supprimé.');
        this.charger();
      },
      error: () => { this.saving.set(false); this.toast.error('Erreur lors de la suppression.'); },
    });
  }

  sectionName(id: number) {
    return this.sections().find(s => s.id === id)?.nom ?? `#${id}`;
  }

  fieldError(f: string) { const c = this.form.get(f); return c?.invalid && (c.dirty || c.touched); }

  badgeRole(r: RoleUser) {
    return {
      ADMIN:          'bg-coskas-dark text-white',
      ADMIN_REGIONAL: 'bg-purple-100 text-purple-700',
      ADMIN_SECTION:  'bg-indigo-100 text-indigo-700',
      TRESORIER:      'bg-amber-50 text-amber-700',
      SUPERVISEUR:    'bg-blue-100 text-blue-700',
      COLLECTEUR:     'bg-coskas-green/10 text-coskas-green',
      MEMBRE:         'bg-gray-100 text-gray-600',
    }[r] ?? 'bg-gray-100 text-gray-600';
  }

  avatarColor(r: RoleUser) {
    return {
      ADMIN:          'bg-coskas-dark text-coskas-green',
      ADMIN_REGIONAL: 'bg-purple-100 text-purple-700',
      ADMIN_SECTION:  'bg-indigo-100 text-indigo-700',
      TRESORIER:      'bg-amber-100 text-amber-800',
      SUPERVISEUR:    'bg-blue-100 text-blue-700',
      COLLECTEUR:     'bg-coskas-green/10 text-coskas-green',
      MEMBRE:         'bg-gray-100 text-gray-600',
    }[r] ?? 'bg-gray-100 text-gray-600';
  }
}
