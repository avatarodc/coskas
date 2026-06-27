import { Component, computed, input, output, signal, HostListener, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { MAIN_NAV, ADMIN_NAV, NavItem } from '../../core/config/nav.config';
import { RoleUser } from '../../core/models';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <aside [class]="sidebarClass()">

      <!-- ── Logo ── -->
      <div class="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-800 shrink-0">
        <img src="assets/logo.jpg"
             alt="Logo COSKAS"
             class="w-10 h-10 object-contain rounded-full shrink-0">
        @if (!collapsed()) {
          <div class="overflow-hidden">
            <p class="font-display font-bold text-coskas-green text-base leading-tight tracking-wide">
              C.O.S.K.A.S
            </p>
            <p class="text-coskas-muted text-[9px] leading-tight mt-0.5">
              Comité d'Organisation au Service<br>du Khalife Ababacar SY
            </p>
          </div>
        }
      </div>

      <!-- ── Périmètre restreint ── -->
      @if (!collapsed() && auth.sectionId()) {
       <!-- <div class="mx-3 mt-3 px-3 py-2 rounded-md border border-coskas-green/30 bg-coskas-light shrink-0">
          <p class="text-coskas-green text-xs font-medium flex items-center gap-1.5">
            <svg class="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd"
                    d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                    clip-rule="evenodd"/>
            </svg>
            Périmètre restreint
          </p>
        </div>-->
      }

      <!-- ── Navigation principale ── -->
      <nav class="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">

        @for (item of mainItems(); track item.route) {
          <a [routerLink]="item.route"
             routerLinkActive="nav-active"
             [routerLinkActiveOptions]="{ exact: item.route === '/dashboard' }"
             class="nav-item"
             [class.justify-center]="collapsed()"
             [title]="collapsed() ? item.label : ''">
            <span class="nav-icon shrink-0" [innerHTML]="safeIcon(item.icon)"></span>
            @if (!collapsed()) {
              <span class="flex-1 text-sm truncate">{{ item.label }}</span>
            }
          </a>
        }

        <!-- Groupe Administration -->
        @if (adminItems().length > 0) {
          @if (!collapsed()) {
            <div class="pt-5 pb-1 px-2">
              <p class="text-gray-400 text-[10px] uppercase tracking-widest font-semibold">
                Administration
              </p>
            </div>
          } @else {
            <div class="my-3 h-px bg-gray-200 dark:bg-gray-700"></div>
          }
          @for (item of adminItems(); track item.route) {
            <a [routerLink]="item.route"
               routerLinkActive="nav-active"
               class="nav-item"
               [class.justify-center]="collapsed()"
               [title]="collapsed() ? item.label : ''">
              <span class="nav-icon shrink-0" [innerHTML]="safeIcon(item.icon)"></span>
              @if (!collapsed()) {
                <span class="flex-1 text-sm truncate">{{ item.label }}</span>
              }
            </a>
          }
        }
      </nav>

      <!-- ── Toggle thème ── -->
      <div class="px-3 pb-2 shrink-0" [class.flex]="collapsed()" [class.justify-center]="collapsed()">
        <button type="button"
                (click)="theme.toggle()"
                [title]="theme.isDark() ? 'Mode clair' : 'Mode sombre'"
                class="flex items-center gap-2.5 px-3 py-2 rounded-md w-full
                       text-coskas-muted hover:bg-coskas-light hover:text-coskas-green
                       transition-colors duration-150"
                [class.justify-center]="collapsed()">
          <!-- Icône lune (dark) / soleil (light) -->
          @if (theme.isDark()) {
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>
            </svg>
          } @else {
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/>
            </svg>
          }
          @if (!collapsed()) {
            <span class="text-sm">{{ theme.isDark() ? 'Mode clair' : 'Mode sombre' }}</span>
          }
        </button>
      </div>

      <!-- ── Profil / menu ─────────────────────────────────────────── -->
      <div #profileZone
           class="border-t border-gray-200 dark:border-gray-800 p-3 shrink-0 relative"
           (click)="$event.stopPropagation()">

        <!-- Menu déroulant (au-dessus) -->
        @if (menuOpen()) {
          <div class="absolute bottom-full left-0 right-0 mx-0 mb-0 bg-coskas-nav
                      dark:bg-[#111] border border-gray-200 dark:border-gray-700
                      rounded-md overflow-hidden shadow-lg">
            <button type="button"
                    (click)="goToPassword()"
                    class="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-coskas-dark
                           dark:text-gray-200 hover:bg-coskas-light dark:hover:bg-[#1e1e1e]
                           transition-colors text-left">
              <svg class="w-4 h-4 text-coskas-muted shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/>
              </svg>
              Changer le mot de passe
            </button>
            <div class="h-px bg-gray-100 dark:bg-gray-700"></div>
            <button type="button"
                    (click)="auth.logout()"
                    class="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600
                           hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors text-left">
              <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
              </svg>
              Se déconnecter
            </button>
          </div>
        }

        <!-- Bouton profil -->
        <button type="button"
                (click)="toggleMenu()"
                class="w-full flex items-center gap-3 px-2 py-2 rounded-md
                       hover:bg-gray-100 dark:hover:bg-[#222] text-left transition-colors"
                [class.justify-center]="collapsed()"
                [title]="collapsed() ? (auth.session()?.email ?? '') : ''">
          <div class="w-8 h-8 rounded-full bg-coskas-green flex items-center justify-center shrink-0">
            <span class="text-white text-xs font-bold">{{ initial() }}</span>
          </div>
          @if (!collapsed()) {
            <div class="flex-1 min-w-0">
              <p class="text-coskas-dark dark:text-gray-200 text-sm font-medium truncate">
                {{ auth.session()?.email }}
              </p>
              <p class="text-coskas-muted text-xs">{{ auth.role() }}</p>
            </div>
            <svg class="w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200"
                 [class.rotate-180]="menuOpen()"
                 fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"/>
            </svg>
          }
        </button>
      </div>
    </aside>

    <!-- Overlay mobile -->
    @if (mobileOpen()) {
      <div class="fixed inset-0 bg-black/40 z-30 lg:hidden"
           (click)="closeMobile.emit()"></div>
    }
  `,
  styles: [`
    :host { display: contents; }

    .nav-item {
      @apply flex items-center gap-3 px-3 py-2.5 rounded-md
             text-gray-600 dark:text-gray-400
             hover:bg-coskas-light hover:text-coskas-green
             transition-all duration-150 cursor-pointer w-full;
    }
    :host-context(.dark) .nav-item:hover {
      background-color: rgba(0,136,42,.1);
      color: #00cc42;
    }
    .nav-active {
      @apply !bg-coskas-light !text-coskas-green font-medium
             border-l-[3px] border-coskas-green !pl-[10px];
    }
    :host-context(.dark) .nav-active {
      background-color: rgba(0,136,42,.12) !important;
      color: #00cc42 !important;
    }
    .nav-icon {
      @apply w-5 h-5 text-current [&_svg]:w-5 [&_svg]:h-5;
    }
  `],
})
export class SidebarComponent {
  mobileOpen  = input(false);
  collapsed   = input(false);
  closeMobile = output();

  menuOpen = signal(false);

  @ViewChild('profileZone') profileZoneRef!: ElementRef<HTMLElement>;

  constructor(
    readonly auth: AuthService,
    readonly theme: ThemeService,
    private sanitizer: DomSanitizer,
    private router: Router,
  ) {}

  toggleMenu() { this.menuOpen.set(!this.menuOpen()); }

  @HostListener('document:click')
  onOutsideClick() { this.menuOpen.set(false); }

  goToPassword() {
    this.menuOpen.set(false);
    this.router.navigate(['/profil/mot-de-passe']);
  }

  safeIcon(icon: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(icon);
  }

  mainItems  = computed(() => this.filtrer(MAIN_NAV));
  adminItems = computed(() => this.filtrer(ADMIN_NAV));

  initial = computed(() =>
    (this.auth.session()?.email?.[0] ?? '?').toUpperCase()
  );

  sidebarClass = computed(() => {
    const base   = 'fixed lg:relative inset-y-0 left-0 z-40 flex flex-col h-full ' +
                   'bg-coskas-nav dark:bg-[#0d0d0d] border-r border-gray-200 dark:border-gray-800 ' +
                   'transition-all duration-300 overflow-hidden';
    const width  = this.collapsed() ? 'w-16' : 'w-64';
    const mobile = this.mobileOpen() ? 'translate-x-0' : '-translate-x-full lg:translate-x-0';
    return `${base} ${width} ${mobile}`;
  });

  private filtrer(items: NavItem[]): NavItem[] {
    const role = this.auth.role() as RoleUser | null;
    return items.filter(item => {
      if (item.roles && (!role || !item.roles.includes(role))) return false;
      if (item.sectionRequired && role === 'SUPERVISEUR' && !this.auth.sectionId()) return false;
      return true;
    });
  }
}
