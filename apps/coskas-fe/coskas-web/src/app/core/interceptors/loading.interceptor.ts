import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs/operators';
import { LoaderService } from '../services/loader.service';

let pendingRequests = 0;

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  // Seulement les GET chargent des données — pas besoin du loader full-page pour les saves
  if (req.method !== 'GET') return next(req);

  const loader = inject(LoaderService);
  pendingRequests++;
  loader.show();

  return next(req).pipe(
    finalize(() => {
      pendingRequests = Math.max(0, pendingRequests - 1);
      if (pendingRequests === 0) loader.hide();
    })
  );
};
