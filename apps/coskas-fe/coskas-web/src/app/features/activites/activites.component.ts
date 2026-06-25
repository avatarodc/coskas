import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ToastService } from '../../shared/services/toast.service';
import { AuthService } from '../../core/services/auth.service';
import { ModalComponent } from '../../shared/components/modal.component';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner.component';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';
import { Activite, TypeActivite, Section, CategorieMembre, StatutActivite, TypeCotisation } from '../../core/models';

@Component({
  selector: 'app-activites',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule, FormsModule, ModalComponent, PaginationComponent, LoadingSpinnerComponent, EmptyStateComponent],
  template: `
    <div class="animate-fade-in space-y-6">

      <!-- En-tête -->
      <div class="flex items-start justify-between gap-4">
        <div>
          <h1 class="page-title">Activités</h1>
          <p class="page-subtitle">Événements COSKAS et leurs cotisations associées</p>
        </div>
        @if (auth.canCreateActivite()) {
          <button (click)="openCreate()" class="btn-primary shrink-0">
            <svg class="w-4 h-4 mr-2 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
            </svg>
            Nouvelle activité
          </button>
        }
      </div>

      <!-- Filtres statut -->
      <div class="flex flex-wrap gap-2">
        @for (f of filtres; track f.value) {
          <button (click)="filtreActif.set(f.value)"
                  class="px-4 py-1.5 rounded-full text-sm font-medium border transition-all"
                  [ngClass]="filtreActif() === f.value ? f.classActive : f.classInactive">
            {{ f.label }}
            <span class="ml-1 opacity-60">({{ compterParStatut(f.value) }})</span>
          </button>
        }
      </div>

      <!-- Contenu -->
      @if (activitesFiltrees().length === 0) {
        <app-empty-state
          title="Aucune activité trouvée"
          subtitle="Créez la première activité COSKAS."
          iconPath="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
      } @else {
        <div class="table-wrapper">
          <table class="table">
              <thead>
                <tr>
                  <th class="text-left">Activité</th>
                  <th class="text-left hidden sm:table-cell">Date</th>
                  <th class="text-left hidden md:table-cell">Cible</th>
                  <th class="text-right hidden sm:table-cell">Montant</th>
                  <th class="text-center">Statut</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (a of activitesFiltrees(); track a.id) {
                  <tr class="hover:bg-gray-50/60 transition-colors">

                    <!-- Nom + type — toujours visible -->
                    <td class="px-4 py-3">
                      <p class="font-semibold text-coskas-dark leading-snug">{{ a.nom }}</p>
                      <p class="text-xs text-coskas-muted">
                        {{ a.typeActiviteLibelle }}
                        <!-- Sur mobile : montant et date affichés ici sous le nom -->
                        <span class="sm:hidden">
                          &nbsp;·&nbsp;{{ a.montantDefaut | number:'1.0-0' }} FCFA
                          &nbsp;·&nbsp;{{ a.dateEvenement | date:'dd/MM/yy' }}
                        </span>
                      </p>
                    </td>

                    <!-- Date — masquée sur mobile -->
                    <td class="px-4 py-3 text-coskas-muted whitespace-nowrap hidden sm:table-cell">
                      {{ a.dateEvenement | date:'dd MMM yyyy' }}
                    </td>

                    <!-- Cible — masquée sur tablette et moins -->
                    <td class="px-4 py-3 text-coskas-muted text-xs hidden md:table-cell">{{ labelCible(a) }}</td>

                    <!-- Montant — masqué sur mobile -->
                    <td class="px-4 py-3 text-right font-bold text-coskas-dark whitespace-nowrap hidden sm:table-cell">
                      {{ a.montantDefaut | number:'1.0-0' }}
                      <span class="text-coskas-muted font-normal text-xs ml-0.5">FCFA</span>
                    </td>

                    <!-- Statut — toujours visible -->
                    <td class="px-4 py-3 text-center">
                      <span class="text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap"
                            [ngClass]="badgeStatut(a.statut)">
                        {{ labelStatut(a.statut) }}
                      </span>
                    </td>

                    <!-- Actions — toujours visibles -->
                    <td class="px-4 py-3">
                      <div class="flex items-center justify-end gap-1">

                        <!-- Voir cotisations -->
                        <a [routerLink]="['/cotisations']" [queryParams]="{ activiteId: a.id }"
                           title="Voir les cotisations"
                           class="p-1.5 rounded-md text-coskas-muted hover:bg-coskas-dark hover:text-white transition-colors">
                          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"/>
                          </svg>
                        </a>

                        <!-- Modifier -->
                        @if (auth.canGererActivite(a) && a.statut === 'PLANIFIEE') {
                          <button (click)="openEdit(a)" title="Modifier l'activité"
                                  class="p-1.5 rounded-md text-coskas-muted hover:bg-coskas-green/10 hover:text-coskas-green transition-colors">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                            </svg>
                          </button>
                        }

                        <!-- Générer cotisations -->
                        @if (a.statut === 'PLANIFIEE' && canGenerer(a)) {
                          <button (click)="openGenerer(a)" title="Générer les cotisations"
                                  class="p-1.5 rounded-md text-coskas-muted hover:bg-coskas-green/10 hover:text-coskas-green transition-colors">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M13 10V3L4 14h7v7l9-11h-7z"/>
                            </svg>
                          </button>
                        }

                        <!-- Clôturer -->
                        @if (auth.canGererActivite(a) && a.statut === 'OUVERTE') {
                          <button (click)="demanderCloture(a)" title="Clôturer l'activité"
                                  class="p-1.5 rounded-md text-coskas-muted hover:bg-red-50 hover:text-red-500 transition-colors">
                            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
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
          [page]="page()"
          [totalPages]="totalPages()"
          [totalElements]="totalElements()"
          [pageSize]="pageSize()"
          [sizes]="[10, 20, 50]"
          (pageChange)="changerPage($event)"
          (sizeChange)="changerTaille($event)"/>
      }
    </div>

    <!-- ══ Modal : créer activité ══════════════════════════════════ -->
    <app-modal [open]="showCreate()" title="Nouvelle activité" size="lg" (closed)="showCreate.set(false)">
      <form [formGroup]="form" (ngSubmit)="soumettre()" class="space-y-4">

        <div class="grid grid-cols-2 gap-4">
          <div class="col-span-2">
            <label class="form-label">Type d'activité <span class="text-red-500">*</span></label>
            <select formControlName="typeActiviteId" class="form-input" (change)="onTypeChange()">
              <option value="">— Sélectionnez —</option>
              @for (t of typesActivite(); track t.id) {
                <option [value]="t.id">{{ t.libelle }}</option>
              }
            </select>
            @if (fieldError('typeActiviteId')) { <p class="form-error">Champ requis</p> }
          </div>

          <div class="col-span-2">
            <label class="form-label">Nom <span class="text-red-500">*</span></label>
            <input formControlName="nom" class="form-input" placeholder="Ex : Gamou 2025"/>
            @if (fieldError('nom')) { <p class="form-error">Champ requis</p> }
          </div>

          <div>
            <label class="form-label">Date de l'événement <span class="text-red-500">*</span></label>
            <input type="date" formControlName="dateEvenement" class="form-input"/>
            @if (fieldError('dateEvenement')) { <p class="form-error">Champ requis</p> }
          </div>

          <div>
            <label class="form-label">{{ labelMontant(form) }}</label>
            <input type="number" formControlName="montantDefaut" class="form-input" min="0" step="500"
                   [placeholder]="form.get('typeCotisation')?.value === 'LIBRE' ? 'Optionnel' : '0'"/>
            @if (form.get('typeCotisation')?.value === 'VARIABLE') {
              <p class="text-[10px] text-amber-600 mt-1">Les collecteurs pourront ajuster à la hausse avec un motif.</p>
            }
            @if (form.get('typeCotisation')?.value === 'LIBRE') {
              <p class="text-[10px] text-coskas-muted mt-1">Laissez 0 pour aucun plancher.</p>
            }
          </div>

          <div class="col-span-2">
            <label class="form-label">Type de cotisation <span class="text-red-500">*</span></label>
            <div class="grid grid-cols-3 gap-2 mt-1">
              @for (opt of typesOpt; track opt.value) {
                <label class="cursor-pointer">
                  <input type="radio" formControlName="typeCotisation" [value]="opt.value" class="sr-only peer"/>
                  <div class="flex items-center gap-2.5 px-3 py-2.5 rounded-md border-2 transition-all
                               border-gray-200 text-coskas-muted bg-white
                               peer-checked:border-coskas-green peer-checked:bg-coskas-green/5 peer-checked:text-coskas-green
                               hover:border-coskas-green/40 hover:bg-gray-50">
                    <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="opt.svgPath"/>
                    </svg>
                    <div>
                      <span class="text-xs font-bold tracking-wide uppercase block">{{ opt.value }}</span>
                      <span class="text-[10px] leading-tight opacity-70">{{ opt.desc }}</span>
                    </div>
                  </div>
                </label>
              }
            </div>
          </div>

          <!-- Cible : radios uniquement pour portée nationale -->
          @if (!auth.sectionId()) {
            <div class="col-span-2">
              <label class="form-label">Cible <span class="text-red-500">*</span></label>
              <div class="grid grid-cols-2 gap-2 mt-1">
                @for (opt of ciblesOpt; track opt.value) {
                  <label class="cursor-pointer">
                    <input type="radio" formControlName="cible" [value]="opt.value" class="sr-only peer"/>
                    <div class="flex items-center gap-2.5 px-3 py-2.5 rounded-md border-2 transition-all
                                 border-gray-200 text-coskas-muted bg-white
                                 peer-checked:border-coskas-green peer-checked:bg-coskas-light peer-checked:text-coskas-green
                                 hover:border-coskas-green/40 hover:bg-gray-50">
                      <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="opt.svgPath"/>
                      </svg>
                      <div>
                        <span class="text-xs font-bold tracking-wide uppercase block">{{ opt.value }}</span>
                        <span class="text-[10px] leading-tight opacity-70">{{ opt.desc }}</span>
                      </div>
                    </div>
                  </label>
                }
              </div>
            </div>
          }

          <!-- Section ciblée : toujours visible pour scopé, conditionnel pour national -->
          @if (auth.sectionId() || form.get('cible')?.value === 'SECTION') {
            <div class="col-span-2">
              <label class="form-label">Section ciblée <span class="text-red-500">*</span></label>
              @if (singleSection()) {
                <div class="form-input bg-gray-50 cursor-default flex items-center gap-2 select-none">
                  <span class="w-2 h-2 rounded-full bg-coskas-green shrink-0"></span>
                  <span class="text-coskas-dark font-medium">{{ singleSection()!.nom }}</span>
                  <span class="text-xs text-coskas-muted">({{ singleSection()!.type }})</span>
                </div>
              } @else {
                <select formControlName="cibleId" class="form-input">
                  <option value="">— Sélectionnez —</option>
                  @for (s of sections(); track s.id) {
                    <option [value]="s.id">{{ s.nom }} ({{ s.type }})</option>
                  }
                </select>
              }
            </div>
          }



          <div class="col-span-2">
            <label class="form-label">Description</label>
            <textarea formControlName="description" rows="2"
                      class="form-input resize-none" placeholder="Détails optionnels…"></textarea>
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-3 border-t border-gray-100">
          <button type="button" (click)="showCreate.set(false)" class="btn-outline">Annuler</button>
          <button type="submit" [disabled]="saving()" class="btn-primary">
            @if (saving()) {
              <svg class="w-4 h-4 mr-2 animate-spin inline" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
            }
            Créer
          </button>
        </div>
      </form>
    </app-modal>

    <!-- ══ Modal : modifier activité ═════════════════════════════ -->
    <app-modal [open]="showEdit()" title="Modifier l'activité" size="lg" (closed)="showEdit.set(false)">
      <form [formGroup]="editForm" (ngSubmit)="soumettreEdit()" class="space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div class="col-span-2">
            <label class="form-label">Type d'activité <span class="text-red-500">*</span></label>
            <select formControlName="typeActiviteId" class="form-input">
              <option value="">— Sélectionnez —</option>
              @for (t of typesActivite(); track t.id) {
                <option [value]="t.id">{{ t.libelle }}</option>
              }
            </select>
          </div>
          <div class="col-span-2">
            <label class="form-label">Nom <span class="text-red-500">*</span></label>
            <input formControlName="nom" class="form-input"/>
          </div>
          <div>
            <label class="form-label">Date de l'événement <span class="text-red-500">*</span></label>
            <input type="date" formControlName="dateEvenement" class="form-input"/>
          </div>
          <div>
            <label class="form-label">{{ labelMontant(editForm) }}</label>
            <input type="number" formControlName="montantDefaut" class="form-input" min="0" step="500"
                   [placeholder]="editForm.get('typeCotisation')?.value === 'LIBRE' ? 'Optionnel' : '0'"/>
            @if (editForm.get('typeCotisation')?.value === 'VARIABLE') {
              <p class="text-[10px] text-amber-600 mt-1">Les collecteurs pourront ajuster à la hausse avec un motif.</p>
            }
            @if (editForm.get('typeCotisation')?.value === 'LIBRE') {
              <p class="text-[10px] text-coskas-muted mt-1">Laissez 0 pour aucun plancher.</p>
            }
          </div>
          <div class="col-span-2">
            <label class="form-label">Type de cotisation <span class="text-red-500">*</span></label>
            <div class="grid grid-cols-3 gap-2 mt-1">
              @for (opt of typesOpt; track opt.value) {
                <label class="cursor-pointer">
                  <input type="radio" formControlName="typeCotisation" [value]="opt.value" class="sr-only peer"/>
                  <div class="flex items-center gap-2.5 px-3 py-2.5 rounded-md border-2 transition-all
                               border-gray-200 text-coskas-muted bg-white
                               peer-checked:border-coskas-green peer-checked:bg-coskas-green/5 peer-checked:text-coskas-green
                               hover:border-coskas-green/40 hover:bg-gray-50">
                    <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="opt.svgPath"/>
                    </svg>
                    <div>
                      <span class="text-xs font-bold tracking-wide uppercase block">{{ opt.value }}</span>
                      <span class="text-[10px] leading-tight opacity-70">{{ opt.desc }}</span>
                    </div>
                  </div>
                </label>
              }
            </div>
          </div>
          <!-- Cible : radios uniquement pour portée nationale -->
          @if (!auth.sectionId()) {
            <div class="col-span-2">
              <label class="form-label">Cible <span class="text-red-500">*</span></label>
              <div class="grid grid-cols-2 gap-2 mt-1">
                @for (opt of ciblesOpt; track opt.value) {
                  <label class="cursor-pointer">
                    <input type="radio" formControlName="cible" [value]="opt.value" class="sr-only peer"/>
                    <div class="flex items-center gap-2.5 px-3 py-2.5 rounded-md border-2 transition-all
                                 border-gray-200 text-coskas-muted bg-white
                                 peer-checked:border-coskas-green peer-checked:bg-coskas-light peer-checked:text-coskas-green
                                 hover:border-coskas-green/40 hover:bg-gray-50">
                      <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" [attr.d]="opt.svgPath"/>
                      </svg>
                      <div>
                        <span class="text-xs font-bold tracking-wide uppercase block">{{ opt.value }}</span>
                        <span class="text-[10px] leading-tight opacity-70">{{ opt.desc }}</span>
                      </div>
                    </div>
                  </label>
                }
              </div>
            </div>
          }

          <!-- Section ciblée : toujours visible pour scopé, conditionnel pour national -->
          @if (auth.sectionId() || editForm.get('cible')?.value === 'SECTION') {
            <div class="col-span-2">
              <label class="form-label">Section ciblée <span class="text-red-500">*</span></label>
              @if (singleSection()) {
                <div class="form-input bg-gray-50 cursor-default flex items-center gap-2 select-none">
                  <span class="w-2 h-2 rounded-full bg-coskas-green shrink-0"></span>
                  <span class="text-coskas-dark font-medium">{{ singleSection()!.nom }}</span>
                  <span class="text-xs text-coskas-muted">({{ singleSection()!.type }})</span>
                </div>
              } @else {
                <select formControlName="cibleId" class="form-input">
                  <option value="">— Sélectionnez —</option>
                  @for (s of sections(); track s.id) {
                    <option [value]="s.id">{{ s.nom }} ({{ s.type }})</option>
                  }
                </select>
              }
            </div>
          }
          <div class="col-span-2">
            <label class="form-label">Description</label>
            <textarea formControlName="description" rows="2" class="form-input resize-none"></textarea>
          </div>
        </div>
        <div class="flex justify-end gap-3 pt-3 border-t border-gray-100">
          <button type="button" (click)="showEdit.set(false)" class="btn-outline">Annuler</button>
          <button type="submit" [disabled]="saving()" class="btn-primary">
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

    <!-- ══ Modal : générer cotisations ════════════════════════════ -->
    <app-modal [open]="showGenerer()" title="Générer les cotisations" size="sm" (closed)="showGenerer.set(false)">
      @if (activiteSelectionnee()) {
        <div class="space-y-4">
          <div class="bg-gray-50 border border-gray-100 px-4 py-3">
            <p class="text-xs text-coskas-muted">Activité</p>
            <p class="font-semibold text-coskas-dark">{{ activiteSelectionnee()!.nom }}</p>
            <p class="text-xs text-coskas-muted mt-0.5">{{ activiteSelectionnee()!.montantDefaut | number:'1.0-0' }} FCFA / membre</p>
          </div>
          <p class="text-sm text-coskas-muted leading-relaxed">
            Génère une cotisation pour chaque membre ciblé. Cette opération est idempotente —
            les cotisations déjà existantes ne seront pas dupliquées.
          </p>
          <div>
            <label class="form-label">Date d'échéance (optionnelle)</label>
            <input type="date" [(ngModel)]="dateEcheance" class="form-input"/>
          </div>
          <div class="flex justify-end gap-3 pt-2 border-t border-gray-100">
            <button (click)="showGenerer.set(false)" class="btn-outline">Annuler</button>
            <button (click)="generer()" [disabled]="saving()" class="btn-primary">
              @if (saving()) {
                <svg class="w-4 h-4 mr-2 animate-spin inline" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
              }
              Générer les cotisations
            </button>
          </div>
        </div>
      }
    </app-modal>

    <!-- ══ Modal : clôturer ════════════════════════════════════════ -->
    <app-modal [open]="showCloture()" title="Clôturer l'activité" size="sm" (closed)="showCloture.set(false)">
      @if (activiteSelectionnee()) {
        <div class="space-y-4">
          <div class="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 leading-relaxed">
            ⚠️ Cette action est irréversible. Aucun paiement ne pourra être enregistré après clôture.
          </div>
          <p class="text-sm text-coskas-dark">
            Clôturer <strong>{{ activiteSelectionnee()!.nom }}</strong> ?
          </p>
          <div class="flex justify-end gap-3">
            <button (click)="showCloture.set(false)" class="btn-outline">Annuler</button>
            <button (click)="cloturerConfirme()" [disabled]="saving()"
                    class="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors">
              @if (saving()) {
                <svg class="w-4 h-4 mr-2 animate-spin inline" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
              }
              Clôturer définitivement
            </button>
          </div>
        </div>
      }
    </app-modal>
  `,
})
export class ActivitesComponent implements OnInit {
  activites      = signal<Activite[]>([]);
  typesActivite  = signal<TypeActivite[]>([]);
  sections       = signal<Section[]>([]);
  categories     = signal<CategorieMembre[]>([]);
  loading        = signal(true);
  saving         = signal(false);
  page           = signal(0);
  totalPages     = signal(0);
  totalElements  = signal(0);
  pageSize       = signal(12);
  filtreActif    = signal('TOUS');

  showCreate            = signal(false);
  showEdit              = signal(false);
  showGenerer           = signal(false);
  showCloture           = signal(false);
  activiteSelectionnee  = signal<Activite | null>(null);
  dateEcheance          = '';

  form!: FormGroup;
  editForm!: FormGroup;

  filtres = [
    { value: 'TOUS',      label: 'Toutes',     classActive: 'bg-coskas-dark text-white border-coskas-dark',        classInactive: 'bg-white text-coskas-muted border-gray-200 hover:border-coskas-green' },
    { value: 'PLANIFIEE', label: 'Planifiées', classActive: 'bg-blue-100 text-blue-700 border-blue-400',           classInactive: 'bg-white text-coskas-muted border-gray-200 hover:border-blue-300' },
    { value: 'OUVERTE',   label: 'Ouvertes',   classActive: 'bg-green-100 text-coskas-green border-coskas-green',  classInactive: 'bg-white text-coskas-muted border-gray-200 hover:border-coskas-green' },
    { value: 'CLOTUREE',  label: 'Clôturées',  classActive: 'bg-gray-100 text-gray-600 border-gray-400',          classInactive: 'bg-white text-coskas-muted border-gray-200 hover:border-gray-400' },
  ];

  typesOpt = [
    { value: 'FIXE',     svgPath: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',                                                                                                                           desc: 'Montant imposé' },
    { value: 'VARIABLE', svgPath: 'M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4',                                                                                      desc: 'Ajustable / membre' },
    { value: 'LIBRE',    svgPath: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',                                                   desc: 'Au choix du membre' },
  ];

  ciblesOpt = [
    { value: 'TOUS',    svgPath: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z', desc: 'Tous les membres' },
    { value: 'SECTION', svgPath: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z',                                                                                                                desc: 'Par section' },
  ];

  activitesFiltrees = computed(() => {
    const f = this.filtreActif();
    return f === 'TOUS' ? this.activites() : this.activites().filter(a => a.statut === f);
  });

  /** Non-null quand l'utilisateur n'a accès qu'à une seule section (local/restreint). */
  singleSection = computed(() => this.sections().length === 1 ? this.sections()[0] : null);

  constructor(
    private api: ApiService,
    private toast: ToastService,
    private fb: FormBuilder,
    readonly auth: AuthService,
  ) {}

  ngOnInit() {
    this.initForm();
    this.initEditForm();
    this.setupCibleWatcher();
    this.charger();
    this.api.getTypesActivite().subscribe(t => this.typesActivite.set(t));
    this.api.getAccessibleSections().subscribe(s => this.sections.set(s));
    this.api.getCategories().subscribe(c => this.categories.set(c));
  }

  private setupCibleWatcher() {
    this.form.get('cible')!.valueChanges.subscribe(cible => {
      if (cible === 'SECTION' && this.singleSection()) {
        this.form.patchValue({ cibleId: this.singleSection()!.id }, { emitEvent: false });
      }
    });
    this.editForm.get('cible')!.valueChanges.subscribe(cible => {
      if (cible === 'SECTION' && this.singleSection()) {
        this.editForm.patchValue({ cibleId: this.singleSection()!.id }, { emitEvent: false });
      }
    });
  }

  canGenerer(a: { cible: string; cibleId?: number | null; createdBySectionId?: number | null }): boolean {
    if (!this.auth.canCreateActivite()) return false;
    return this.auth.canGererActivite(a); // même règle : seul le propriétaire de l'activité peut générer
  }

  charger() {
    this.loading.set(true);
    this.api.getActivites(this.page(), this.pageSize()).subscribe({
      next: p => { this.activites.set(p.content); this.totalPages.set(p.totalPages); this.totalElements.set(p.totalElements); this.loading.set(false); },
      error: () => { this.toast.error('Erreur lors du chargement.'); this.loading.set(false); },
    });
  }

  initForm() {
    this.form = this.fb.group({
      typeActiviteId: ['', Validators.required],
      nom:            ['', Validators.required],
      description:    [''],
      dateEvenement:  ['', Validators.required],
      typeCotisation: ['FIXE'],
      montantDefaut:  [0],
      cible:          ['TOUS'],
      cibleId:        [null],
    });
  }

  initEditForm() {
    this.editForm = this.fb.group({
      typeActiviteId: ['', Validators.required],
      nom:            ['', Validators.required],
      description:    [''],
      dateEvenement:  ['', Validators.required],
      typeCotisation: ['FIXE'],
      montantDefaut:  [0],
      cible:          ['TOUS'],
      cibleId:        [null],
    });
  }

  openCreate() {
    const single = this.singleSection();
    this.form.reset({
      typeCotisation: 'FIXE',
      cible:   single ? 'SECTION' : 'TOUS',
      cibleId: single?.id ?? null,
      montantDefaut: 0,
    });
    this.showCreate.set(true);
  }

  openEdit(a: Activite) {
    this.activiteSelectionnee.set(a);
    this.editForm.patchValue({
      typeActiviteId: a.typeActiviteId,
      nom:            a.nom,
      description:    a.description ?? '',
      dateEvenement:  a.dateEvenement,
      typeCotisation: a.typeCotisation,
      montantDefaut:  a.montantDefaut,
      cible:          a.cible,
      cibleId:        a.cibleId ?? null,
    });
    this.showEdit.set(true);
  }

  soumettreEdit() {
    if (this.editForm.invalid) { this.editForm.markAllAsTouched(); return; }
    const a = this.activiteSelectionnee();
    if (!a) return;
    this.saving.set(true);
    const body = { ...this.editForm.value };
    if (body.cible === 'TOUS') body.cibleId = null;
    this.api.updateActivite(a.id, body).subscribe({
      next: () => {
        this.saving.set(false);
        this.showEdit.set(false);
        this.toast.success('Activité mise à jour.');
        this.charger();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error(err?.error?.message ?? 'Erreur lors de la modification.');
      },
    });
  }

  onTypeChange() {
    const id = +this.form.get('typeActiviteId')!.value;
    const type = this.typesActivite().find(t => t.id === id);
    if (type) {
      this.form.patchValue({
        nom: type.libelle,
        typeCotisation: type.typeCotisationDefaut,
        montantDefaut: type.montantDefaut,
      });
    }
  }

  soumettre() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const body = { ...this.form.value };
    if (body.cible === 'TOUS') body.cibleId = null;
    this.api.createActivite(body).subscribe({
      next: (a) => {
        this.saving.set(false);
        this.showCreate.set(false);
        this.toast.success(`Activité "${a.nom}" créée avec succès.`);
        this.charger();
        this.activiteSelectionnee.set(a);
        this.dateEcheance = '';
        this.showGenerer.set(true);
      },
      error: () => { this.saving.set(false); this.toast.error('Erreur lors de la création.'); },
    });
  }

  openGenerer(a: Activite) {
    this.activiteSelectionnee.set(a);
    this.dateEcheance = '';
    this.showGenerer.set(true);
  }

  generer() {
    const a = this.activiteSelectionnee();
    if (!a) return;
    this.saving.set(true);
    this.api.genererCotisations(a.id, { dateEcheance: this.dateEcheance || null }).subscribe({
      next: (r) => {
        this.saving.set(false);
        this.showGenerer.set(false);
        this.toast.success(r?.message ?? 'Cotisations générées avec succès.');
        this.charger();
      },
      error: (err) => { this.saving.set(false); this.toast.error(err?.error?.message ?? 'Erreur lors de la génération.'); },
    });
  }

  demanderCloture(a: Activite) { this.activiteSelectionnee.set(a); this.showCloture.set(true); }

  cloturerConfirme() {
    const a = this.activiteSelectionnee();
    if (!a) return;
    this.saving.set(true);
    this.api.cloturerActivite(a.id).subscribe({
      next: () => { this.saving.set(false); this.showCloture.set(false); this.toast.success('Activité clôturée.'); this.charger(); },
      error: () => { this.saving.set(false); this.toast.error('Erreur lors de la clôture.'); },
    });
  }

  changerPage(p: number)   { this.page.set(p); this.charger(); }
  changerTaille(s: number) { this.pageSize.set(s); this.page.set(0); this.charger(); }

  compterParStatut(statut: string) {
    return statut === 'TOUS' ? this.activites().length : this.activites().filter(a => a.statut === statut).length;
  }

  labelMontant(fg: FormGroup) {
    const type = fg.get('typeCotisation')?.value;
    if (type === 'VARIABLE') return 'Montant minimum (FCFA) *';
    if (type === 'LIBRE')    return 'Plancher optionnel (FCFA)';
    return 'Montant imposé (FCFA) *';
  }

  fieldError(f: string) {
    const c = this.form.get(f);
    return c?.invalid && (c.dirty || c.touched);
  }

  badgeStatut(s: StatutActivite) {
    return {
      PLANIFIEE: 'bg-blue-100 text-blue-700',
      OUVERTE:   'bg-green-100 text-coskas-green',
      CLOTUREE:  'bg-gray-100 text-gray-500',
    }[s] ?? 'bg-gray-100 text-gray-500';
  }

  badgeCotisation(t: TypeCotisation) {
    return {
      FIXE:     'bg-coskas-green/10 text-coskas-green',
      VARIABLE: 'bg-amber-50 text-amber-700',
      LIBRE:    'bg-gray-100 text-gray-500',
    }[t] ?? 'bg-gray-100 text-gray-500';
  }

  labelStatut(s: StatutActivite) {
    return { PLANIFIEE: 'Planifiée', OUVERTE: 'Ouverte', CLOTUREE: 'Clôturée' }[s] ?? s;
  }

  labelCible(a: Activite) {
    return { TOUS: 'Tous les membres', SECTION: 'Par section', CATEGORIE: 'Par catégorie' }[a.cible] ?? a.cible;
  }
}
