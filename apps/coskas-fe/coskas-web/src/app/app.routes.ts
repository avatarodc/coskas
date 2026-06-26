import { Routes } from '@angular/router';
import { authGuard, mustChangePwdGuard, roleGuard, homeRoute } from './core/guards/auth.guard';
import { inject } from '@angular/core';
import { AuthService } from './core/services/auth.service';
import { Router } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    canActivate: [() => {
      const auth   = inject(AuthService);
      const router = inject(Router);
      return router.createUrlTree([homeRoute(auth)]);
    }],
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
  },

  // Auth (sans layout)
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login.component').then(m => m.LoginComponent),
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' },
    ],
  },

  // App (avec layout principal)
  {
    path: '',
    loadComponent: () =>
      import('./layout/main-layout.component').then(m => m.MainLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        canActivate: [() => {
          const auth = inject(AuthService);
          const router = inject(Router);
          if (auth.hasRole('MEMBRE')) return router.createUrlTree(['/mes-cotisations']);
          return true;
        }],
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
      },
      {
        path: 'membres',
        loadComponent: () =>
          import('./features/membres/membres.component').then(m => m.MembresComponent),
      },
      {
        path: 'activites',
        loadComponent: () =>
          import('./features/activites/activites.component').then(m => m.ActivitesComponent),
      },
      {
        path: 'cotisations',
        loadComponent: () =>
          import('./features/cotisations/cotisations.component').then(m => m.CotisationsComponent),
      },
      {
        path: 'mes-cotisations',
        loadComponent: () =>
          import('./features/membre/mes-cotisations.component').then(m => m.MesCotisationsComponent),
      },
      {
        path: 'paiements',
        loadComponent: () =>
          import('./features/paiements/paiements.component').then(m => m.PaiementsComponent),
      },
      {
        path: 'depenses',
        loadComponent: () =>
          import('./features/depenses/depenses.component').then(m => m.DepensesComponent),
      },
      {
        path: 'rapports',
        canActivate: [() => {
          const auth   = inject(AuthService);
          const router = inject(Router);
          if (auth.hasRole('MEMBRE')) return router.createUrlTree(['/mes-cotisations']);
          return true;
        }],
        loadComponent: () =>
          import('./features/rapports/rapports.component').then(m => m.RapportsComponent),
      },
      {
        path: 'profil/mot-de-passe',
        loadComponent: () =>
          import('./features/auth/changer-mot-de-passe/changer-mot-de-passe.component')
            .then(m => m.ChangerMotDePasseComponent),
      },
      {
        path: 'administration',
        children: [
          {
            path: 'utilisateurs',
            loadComponent: () =>
              import('./features/administration/utilisateurs.component').then(m => m.UtilisateursComponent),
          },
          {
            path: 'sections',
            loadComponent: () =>
              import('./features/administration/sections.component').then(m => m.SectionsComponent),
          },
          {
            path: 'types-activite',
            loadComponent: () =>
              import('./features/administration/types-activite.component').then(m => m.TypesActiviteComponent),
          },
        ],
      },
    ],
  },

  // Changement de mot de passe forcé (sans layout principal)
  {
    path: 'changer-mot-de-passe',
    canActivate: [mustChangePwdGuard],
    loadComponent: () =>
      import('./features/auth/changer-mot-de-passe/changer-mot-de-passe.component')
        .then(m => m.ChangerMotDePasseComponent),
  },

  {
    path: '**',
    canActivate: [() => {
      const auth   = inject(AuthService);
      const router = inject(Router);
      return router.createUrlTree([homeRoute(auth)]);
    }],
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
  },
];
