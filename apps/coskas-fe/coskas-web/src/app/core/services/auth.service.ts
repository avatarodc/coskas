import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap, catchError, map } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';
import { LoginRequest, LoginResponse, RoleUser, ApiResponse } from '../models';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY   = 'coskas_token';
  private readonly REFRESH_KEY = 'coskas_refresh';
  private readonly USER_KEY    = 'coskas_user';

  private _session = signal<LoginResponse | null>(this.loadSession());

  readonly session            = this._session.asReadonly();
  readonly isLogged           = computed(() => !!this._session());
  readonly role               = computed(() => this._session()?.role ?? null);
  readonly userId             = computed(() => this._session()?.userId ?? null);
  readonly sectionId          = computed(() => this._session()?.sectionId ?? null);
  readonly telephone          = computed(() => this._session()?.telephone ?? null);
  readonly membreId           = computed(() => this._session()?.membreId ?? null);
  readonly mustChangePassword = computed(() => !!this._session()?.mustChangePassword);

  private tokenRefreshTimer?: ReturnType<typeof setTimeout>;

  constructor(private http: HttpClient, private router: Router) {
    // Si une session existe déjà (même onglet, rechargement page), relancer le timer
    const token = this.getToken();
    if (token) this.scheduleTokenRefresh(token);
  }

  login(req: LoginRequest) {
    return this.http.post<ApiResponse<LoginResponse>>(
      `${environment.apiUrl}/auth/login`, req
    ).pipe(
      tap(res => {
        const data = res.data;
        // sessionStorage : les tokens disparaissent à la fermeture du navigateur
        sessionStorage.setItem(this.TOKEN_KEY,   data.accessToken);
        sessionStorage.setItem(this.REFRESH_KEY, data.refreshToken);
        sessionStorage.setItem(this.USER_KEY,    JSON.stringify(data));
        this._session.set(data);
        this.scheduleTokenRefresh(data.accessToken);
      }),
      catchError(err => throwError(() => err))
    );
  }

  /**
   * Demande un nouvel access token avec le refresh token stocké.
   * Retourne le nouveau access token si succès, sinon logout.
   */
  refresh(): Observable<string> {
    const refreshToken = sessionStorage.getItem(this.REFRESH_KEY);
    if (!refreshToken) {
      this.clearSession();
      return throwError(() => new Error('No refresh token'));
    }

    return this.http.post<ApiResponse<{ accessToken: string }>>(
      `${environment.apiUrl}/auth/refresh`,
      { refreshToken }
    ).pipe(
      tap(res => {
        const newToken = res.data.accessToken;
        sessionStorage.setItem(this.TOKEN_KEY, newToken);
        const current = this._session();
        if (current) {
          const updated = { ...current, accessToken: newToken };
          sessionStorage.setItem(this.USER_KEY, JSON.stringify(updated));
          this._session.set(updated);
        }
        this.scheduleTokenRefresh(newToken);
      }),
      map(res => res.data.accessToken),
      catchError(err => {
        this.clearSession();
        this.router.navigate(['/auth/login']);
        return throwError(() => err);
      })
    );
  }

  logout() {
    const refreshToken = sessionStorage.getItem(this.REFRESH_KEY);
    if (refreshToken) {
      // Fire-and-forget : on révoque côté serveur sans attendre la réponse
      this.http.post(`${environment.apiUrl}/auth/logout`, { refreshToken }).subscribe();
    }
    this.clearSession();
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return sessionStorage.getItem(this.TOKEN_KEY);
  }

  getRefreshToken(): string | null {
    return sessionStorage.getItem(this.REFRESH_KEY);
  }

  /** Appelé après changement de mot de passe : met à jour access + refresh token. */
  updateTokens(accessToken: string, refreshToken: string) {
    sessionStorage.setItem(this.TOKEN_KEY,   accessToken);
    sessionStorage.setItem(this.REFRESH_KEY, refreshToken);
    const current = this._session();
    if (current) {
      const updated = { ...current, mustChangePassword: false, accessToken, refreshToken };
      sessionStorage.setItem(this.USER_KEY, JSON.stringify(updated));
      this._session.set(updated);
    }
    this.scheduleTokenRefresh(accessToken);
  }

  hasRole(...roles: RoleUser[]): boolean {
    const r = this.role();
    return r ? roles.includes(r) : false;
  }

  canManage(): boolean {
    return this.hasRole('ADMIN', 'TRESORIER');
  }

  /** ADMIN, TRESORIER national, OU SUPERVISEUR/TRESORIER scopé à une section (président de section). */
  canGererMembres(): boolean {
    if (this.hasRole('ADMIN', 'TRESORIER')) return true;
    return this.hasRole('SUPERVISEUR') && this.sectionId() !== null;
  }

  canGererUtilisateurs(): boolean {
    return this.hasRole('ADMIN')
        || this.hasRole('ADMIN_REGIONAL')
        || this.hasRole('ADMIN_SECTION')
        || (this.hasRole('SUPERVISEUR') && this.sectionId() !== null);
  }

  canCreateActivite(): boolean {
    return this.hasRole('ADMIN', 'TRESORIER', 'SUPERVISEUR');
  }

  /**
   * Peut modifier/clôturer/générer cette activité ?
   * - National (sectionId=null) : toujours oui
   * - Activité avec createdBySectionId : doit correspondre exactement à la section du user
   * - Activité legacy (createdBySectionId=null, cible=SECTION) : autorisé si cibleId == sectionId du user
   * - Activité legacy (cible=TOUS, createdBySectionId=null) : réservé au national
   */
  canGererActivite(a: { cible?: string; cibleId?: number | null; createdBySectionId?: number | null }): boolean {
    const sid = this.sectionId();
    if (!sid) return true;
    if (a.createdBySectionId != null) return a.createdBySectionId === sid;
    return a.cible === 'SECTION' && a.cibleId === sid;
  }

  canView(): boolean {
    return this.hasRole('ADMIN', 'TRESORIER', 'SUPERVISEUR');
  }

  private clearSession() {
    clearTimeout(this.tokenRefreshTimer);
    sessionStorage.removeItem(this.TOKEN_KEY);
    sessionStorage.removeItem(this.REFRESH_KEY);
    sessionStorage.removeItem(this.USER_KEY);
    this._session.set(null);
  }

  private scheduleTokenRefresh(token: string): void {
    clearTimeout(this.tokenRefreshTimer);
    const exp = this.parseTokenExpiry(token);
    if (!exp) return;
    const delayMs = exp * 1000 - Date.now() - 30_000; // 30s avant expiration
    if (delayMs <= 0) {
      // Token déjà expiré ou expirant dans moins de 30s → refresh immédiat
      this.refresh().subscribe({ error: () => {} });
      return;
    }
    this.tokenRefreshTimer = setTimeout(() => {
      this.refresh().subscribe({ error: () => {} });
    }, delayMs);
  }

  private parseTokenExpiry(token: string): number | null {
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return typeof payload.exp === 'number' ? payload.exp : null;
    } catch { return null; }
  }

  private loadSession(): LoginResponse | null {
    try {
      const raw = sessionStorage.getItem(this.USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }
}
