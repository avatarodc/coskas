import { RoleUser } from '../models';

export interface NavItem {
  label:          string;
  route:          string;
  icon:           string;
  roles?:         RoleUser[];   // undefined = accessible à tous les rôles connectés
  sectionRequired?: boolean;    // si true + rôle SUPERVISEUR : masqué sans sectionId
  group?:         string;
  badge?:         string;
}

// ────────────────────────────────────────────────────────────────────────────
// NAVIGATION PRINCIPALE
// Pour ajouter une fonctionnalité : ajouter une entrée ici + créer la route
// dans app.routes.ts. Ne pas modifier sidebar.component.ts.
// ────────────────────────────────────────────────────────────────────────────
export const MAIN_NAV: NavItem[] = [
  {
    label: 'Tableau de bord',
    route: '/dashboard',
    roles: ['ADMIN', 'TRESORIER', 'SUPERVISEUR', 'COLLECTEUR'],
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
               d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
           </svg>`,
  },
  {
    label: 'Membres',
    route: '/membres',
    roles: ['ADMIN', 'TRESORIER', 'SUPERVISEUR', 'COLLECTEUR'],
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
               d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
           </svg>`,
  },
  {
    label: 'Mes cotisations',
    route: '/mes-cotisations',
    roles: ['MEMBRE'],
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
               d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
           </svg>`,
  },
  {
    label: 'Activités',
    route: '/activites',
    roles: ['ADMIN', 'TRESORIER', 'SUPERVISEUR'],
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
               d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
           </svg>`,
  },
  {
    label: 'Cotisations',
    route: '/cotisations',
    roles: ['ADMIN', 'TRESORIER', 'SUPERVISEUR', 'COLLECTEUR'],
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
               d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/>
           </svg>`,
  },
  {
    label: 'Paiements',
    route: '/paiements',
    roles: ['ADMIN', 'TRESORIER', 'COLLECTEUR'],
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
               d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/>
           </svg>`,
  },
  {
    label: 'Dépenses',
    route: '/depenses',
    roles: ['ADMIN', 'TRESORIER', 'SUPERVISEUR'],
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
               d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
           </svg>`,
  },
  {
    label: 'Rapports',
    route: '/rapports',
    roles: ['ADMIN', 'TRESORIER', 'SUPERVISEUR'],
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
               d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
           </svg>`,
  },
];

// ────────────────────────────────────────────────────────────────────────────
// NAVIGATION ADMINISTRATION
// ────────────────────────────────────────────────────────────────────────────
export const ADMIN_NAV: NavItem[] = [
  {
    label: 'Utilisateurs',
    route: '/administration/utilisateurs',
    roles: ['ADMIN', 'SUPERVISEUR'],
    sectionRequired: true,
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
               d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
           </svg>`,
  },
  {
    label: 'Sections',
    route: '/administration/sections',
    roles: ['ADMIN'],
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
               d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
           </svg>`,
  },
  {
    label: "Types d'activité",
    route: '/administration/types-activite',
    roles: ['ADMIN'],
    icon: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
               d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/>
           </svg>`,
  },
];
