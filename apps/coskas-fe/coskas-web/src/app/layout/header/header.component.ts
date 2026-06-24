import { Component, OnInit, OnDestroy, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';

const ROUTE_LABELS: Record<string, string> = {
  '/dashboard':            'Tableau de bord',
  '/membres':              'Membres',
  '/cotisations':          'Cotisations',
  '/paiements':            'Paiements',
  '/depenses':             'Dépenses',
  '/sections':             'Sections',
  '/activites':            'Activités',
  '/rapports':             'Rapports',
  '/changer-mot-de-passe': 'Mot de passe',
};

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="h-14 bg-white dark:bg-[#111111] border-b-2 border-coskas-green
                   flex items-center px-4 lg:px-6 gap-3 shrink-0">

      <!-- Burger mobile -->
      <button (click)="toggleMobile.emit()"
              class="lg:hidden p-1.5 rounded text-gray-500 dark:text-gray-400
                     hover:bg-gray-100 dark:hover:bg-[#222] transition-colors">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
        </svg>
      </button>

      <!-- Toggle collapse desktop -->
      <button (click)="toggleCollapse.emit()"
              class="hidden lg:flex p-1.5 rounded text-gray-400 dark:text-gray-500
                     hover:bg-gray-100 dark:hover:bg-[#222] hover:text-coskas-green transition-colors">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h7"/>
        </svg>
      </button>

      <!-- Indicateur de page courante -->
      <div class="flex-1 flex items-center gap-2 min-w-0">
        @if (pageLabel()) {
          <span class="w-1.5 h-1.5 rounded-full bg-coskas-green shrink-0"></span>
          <span class="text-sm font-medium text-coskas-dark dark:text-gray-200 truncate">{{ pageLabel() }}</span>
        }
      </div>

      <!-- Rôle badge -->
      <span class="hidden sm:inline-flex badge" [class]="roleBadgeClass()">
        {{ auth.role() }}
      </span>

      <!-- Avatar -->
      <div class="w-8 h-8 rounded-full bg-coskas-green flex items-center justify-center
                  cursor-pointer hover:bg-coskas-darker transition-colors"
           (click)="auth.logout()" title="Se déconnecter">
        <span class="text-white text-xs font-bold">{{ initial() }}</span>
      </div>
    </header>
  `,
})
export class HeaderComponent implements OnInit, OnDestroy {
  toggleMobile   = output();
  toggleCollapse = output();

  pageLabel = signal('');
  private sub!: Subscription;

  constructor(
    readonly auth: AuthService,
    private router: Router,
  ) {}

  ngOnInit() {
    this.updateLabel(this.router.url);
    this.sub = this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
    ).subscribe(e => this.updateLabel((e as NavigationEnd).urlAfterRedirects));
  }

  ngOnDestroy() { this.sub?.unsubscribe(); }

  private updateLabel(url: string) {
    const path = '/' + (url.split('/')[1] ?? '');
    this.pageLabel.set(ROUTE_LABELS[path] ?? '');
  }

  initial = () => (this.auth.session()?.email?.[0] ?? '?').toUpperCase();

  roleBadgeClass = () => {
    const map: Record<string, string> = {
      ADMIN:       'badge-green',
      TRESORIER:   'badge-amber',
      SUPERVISEUR: 'badge-blue',
      COLLECTEUR:  'badge-gray',
      MEMBRE:      'badge-gray',
    };
    return map[this.auth.role() ?? ''] ?? 'badge-gray';
  };
}
