import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { RoleUser } from '../models';

/** Destination par défaut selon le rôle (après login ou wildcard). */
export function homeRoute(auth: AuthService): string {
  return auth.hasRole('MEMBRE') ? '/mes-cotisations' : '/dashboard';
}

export const authGuard: CanActivateFn = () => {
  const auth   = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLogged()) return router.createUrlTree(['/auth/login']);
  if (auth.mustChangePassword()) return router.createUrlTree(['/changer-mot-de-passe']);
  return true;
};

export const mustChangePwdGuard: CanActivateFn = () => {
  const auth   = inject(AuthService);
  const router = inject(Router);
  if (!auth.isLogged()) return router.createUrlTree(['/auth/login']);
  if (!auth.mustChangePassword()) return router.createUrlTree(['/dashboard']);
  return true;
};

export const roleGuard = (...roles: RoleUser[]): CanActivateFn => () => {
  const auth   = inject(AuthService);
  const router = inject(Router);
  if (auth.hasRole(...roles)) return true;
  return router.createUrlTree(['/dashboard']);
};
