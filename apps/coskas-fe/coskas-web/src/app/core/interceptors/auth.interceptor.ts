import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, filter, take } from 'rxjs/operators';
import { throwError, BehaviorSubject, EMPTY } from 'rxjs';
import { AuthService } from '../services/auth.service';

const LOGOUT_SENTINEL = '__LOGOUT__';

let isRefreshing = false;
const refreshSubject = new BehaviorSubject<string | null>(null);

const PUBLIC_URL_FRAGMENTS = ['/auth/login', '/auth/refresh', '/auth/logout'];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth  = inject(AuthService);
  const token = auth.getToken();

  const isPublic = PUBLIC_URL_FRAGMENTS.some(f => req.url.includes(f));
  const authReq = (token && !isPublic)
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && token && !isPublic) {
        return handle401(req, next, auth);
      }
      return throwError(() => err);
    })
  );
};

function handle401(req: HttpRequest<unknown>, next: HttpHandlerFn, auth: AuthService) {
  if (!isRefreshing) {
    isRefreshing = true;
    refreshSubject.next(null);

    return auth.refresh().pipe(
      switchMap(newToken => {
        isRefreshing = false;
        refreshSubject.next(newToken);
        return next(addToken(req, newToken));
      }),
      catchError(() => {
        isRefreshing = false;
        // Débloquer toutes les requêtes en attente puis déconnecter
        refreshSubject.next(LOGOUT_SENTINEL);
        auth.logout();
        return EMPTY;
      })
    );
  }

  return refreshSubject.pipe(
    filter(t => t !== null),
    take(1),
    switchMap(token => {
      // Le refresh a échoué → ne rien émettre (logout déjà en cours)
      if (token === LOGOUT_SENTINEL) return EMPTY;
      return next(addToken(req, token!));
    })
  );
}

function addToken(req: HttpRequest<unknown>, token: string): HttpRequest<unknown> {
  return req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
}
