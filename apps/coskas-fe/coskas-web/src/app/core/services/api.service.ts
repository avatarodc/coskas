import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ApiResponse, Page,
  Membre, Activite, Cotisation, Paiement,
  Depense, DashboardStats, TypeActivite, Section, CategorieMembre,
  LoginResponse, User
} from '../models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private buildParams(params?: Record<string, any>): HttpParams {
    let p = new HttpParams();
    if (params) Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null) p = p.set(k, v); });
    return p;
  }

  private get<T>(path: string, params?: Record<string, any>): Observable<T> {
    return this.http.get<ApiResponse<T>>(`${this.base}${path}`, { params: this.buildParams(params) })
      .pipe(map(r => r.data));
  }

  /** Handles ListResponseObject: {items, totalItems, totalPages} → Page<T> */
  private getList<T>(path: string, params?: Record<string, any>): Observable<Page<T>> {
    return this.http.get<{items: T[], totalItems: number, totalPages: number}>(
      `${this.base}${path}`, { params: this.buildParams(params) }
    ).pipe(map(r => ({
      content: r.items,
      totalElements: r.totalItems,
      totalPages: r.totalPages,
      size: params?.['size'] ?? 20,
      number: params?.['page'] ?? 0,
    })));
  }

  private post<T>(path: string, body?: any): Observable<T> {
    return this.http.post<ApiResponse<T>>(`${this.base}${path}`, body).pipe(map(r => r.data));
  }
  private put<T>(path: string, body?: any): Observable<T> {
    return this.http.put<ApiResponse<T>>(`${this.base}${path}`, body).pipe(map(r => r.data));
  }
  private patch<T>(path: string, body?: any): Observable<T> {
    return this.http.patch<ApiResponse<T>>(`${this.base}${path}`, body).pipe(map(r => r.data));
  }
  private delete<T>(path: string): Observable<T> {
    return this.http.delete<ApiResponse<T>>(`${this.base}${path}`).pipe(map(r => r.data));
  }

  // ── Dashboard ─────────────────────────────────────────────────────
  getDashboardStats(annee?: number)            { return this.get<DashboardStats>('/dashboard', annee ? { annee } : {}); }
  getActiviteStats(id: number)                 { return this.get<any>(`/dashboard/activite/${id}`); }
  getMauvaisPayeurs(joursMin = 0)              { return this.get<any[]>('/dashboard/mauvais-payeurs', { joursMinRetard: joursMin }); }
  getActivitesEnCours()                        { return this.get<any[]>('/dashboard/activites-en-cours'); }
  getPaiementsRecents(limit = 8)               { return this.get<any[]>('/dashboard/paiements-recents', { limit }); }

  // ── Membres ───────────────────────────────────────────────────────
  getMembres(page = 0, size = 20, search?: string, statut?: string, filterSectionId?: number) {
    return this.getList<Membre>('/membres', { page, size, search, statut: statut || undefined, filterSectionId: filterSectionId || undefined });
  }
  getMembre(id: number)                        { return this.get<Membre>(`/membres/${id}`); }
  createMembre(body: any)                      { return this.post<Membre>('/membres', body); }
  updateMembre(id: number, body: any)          { return this.put<Membre>(`/membres/${id}`, body); }
  deleteMembre(id: number)                     { return this.delete<void>(`/membres/${id}`); }
  importMembres(file: File, sectionId: number, categorieId?: number | null) {
    const fd = new FormData();
    fd.append('file', file);
    let params = new HttpParams().set('sectionId', sectionId);
    if (categorieId) params = params.set('categorieId', categorieId);
    return this.http.post<ApiResponse<any>>(`${this.base}/membres/import`, fd, { params }).pipe(map(r => r.data));
  }
  downloadMembreTemplate() {
    return this.http.get(`${this.base}/membres/template`, { responseType: 'blob' });
  }

  // ── Activités ─────────────────────────────────────────────────────
  getActivites(page = 0, size = 20)            { return this.getList<Activite>('/activites', { page, size }); }
  getActivite(id: number)                      { return this.get<Activite>(`/activites/${id}`); }
  createActivite(body: any)                    { return this.post<Activite>('/activites', body); }
  updateActivite(id: number, body: any)        { return this.put<Activite>(`/activites/${id}`, body); }
  ouvrirActivite(id: number)                   { return this.patch<Activite>(`/activites/${id}/ouverture`); }
  cloturerActivite(id: number)                 { return this.patch<Activite>(`/activites/${id}/cloture`); }
  genererCotisations(id: number, body: any)    { return this.post<any>(`/activites/${id}/generer-cotisations`, body); }

  // ── Cotisations ───────────────────────────────────────────────────
  getCotisationsMembre(id: number, page = 0, size = 20)   { return this.getList<Cotisation>(`/cotisations/membre/${id}`, { page, size }); }
  getCotisationsActivite(id: number, page = 0, size = 20) { return this.getList<Cotisation>(`/cotisations/activite/${id}`, { page, size }); }
  ajusterCotisation(id: number, body: any)     { return this.patch<Cotisation>(`/cotisations/${id}/ajuster`, body); }
  dispenserCotisation(id: number, body: any)   { return this.patch<Cotisation>(`/cotisations/${id}/dispenser`, body); }

  // ── Paiements ─────────────────────────────────────────────────────
  getPaiements(page = 0, size = 20, activiteId?: number, mode?: string, statut?: string) {
    return this.getList<Paiement>('/paiements', { page, size, activiteId, mode, statut });
  }
  initierPaiement(body: any)                   { return this.post<any>('/paiements/initier', body); }
  confirmerVirement(ref: string)               { return this.post<any>(`/paiements/${ref}/confirmer-virement`); }

  // ── Dépenses ──────────────────────────────────────────────────────
  getDepenses(activiteId: number)              { return this.get<Depense[]>(`/activites/${activiteId}/depenses`); }
  getDepenseSummary(activiteId: number)        { return this.get<any>(`/activites/${activiteId}/depenses/summary`); }
  createDepense(activiteId: number, body: any) { return this.post<Depense>(`/activites/${activiteId}/depenses`, body); }
  updateDepense(id: number, body: any)         { return this.put<Depense>(`/depenses/${id}`, body); }
  deleteDepense(id: number)                    { return this.delete<void>(`/depenses/${id}`); }
  uploadJustificatif(id: number, file: File) {
    const fd = new FormData(); fd.append('fichier', file);
    return this.http.post<ApiResponse<Depense>>(`${this.base}/depenses/${id}/justificatif`, fd).pipe(map(r => r.data));
  }

  // ── Dépenses — justificatif ───────────────────────────────────────
  marquerRemboursee(id: number)              { return this.patch<Depense>(`/depenses/${id}/rembourser`); }
  getJustificatifUrl(id: number)             { return `${this.base}/depenses/${id}/justificatif`; }
  deleteJustificatif(id: number)             { return this.delete<void>(`/depenses/${id}/justificatif`); }

  // ── Sections ──────────────────────────────────────────────────────
  getSections()                              { return this.get<Section[]>('/sections'); }
  getSectionsAll()                           { return this.get<Section[]>('/sections/all'); }
  getAccessibleSections()                    { return this.get<Section[]>('/sections/accessible'); }
  createSection(body: any)                   { return this.post<Section>('/sections', body); }
  updateSection(id: number, body: any)       { return this.put<Section>(`/sections/${id}`, body); }
  toggleSection(id: number)                  { return this.patch<Section>(`/sections/${id}/toggle`); }

  // ── Catégories membres ────────────────────────────────────────────
  getCategories()                            { return this.get<CategorieMembre[]>('/categories'); }
  createCategorie(body: any)                 { return this.post<CategorieMembre>('/categories', body); }
  updateCategorie(id: number, body: any)     { return this.put<CategorieMembre>(`/categories/${id}`, body); }
  toggleCategorie(id: number)                { return this.patch<CategorieMembre>(`/categories/${id}/toggle`); }

  // ── Types activité ────────────────────────────────────────────────
  getTypesActivite()                         { return this.get<TypeActivite[]>('/types-activite'); }
  getTypesActiviteAll()                      { return this.get<TypeActivite[]>('/types-activite/all'); }
  createTypeActivite(body: any)              { return this.post<TypeActivite>('/types-activite', body); }
  updateTypeActivite(id: number, body: any)  { return this.put<TypeActivite>(`/types-activite/${id}`, body); }
  toggleTypeActivite(id: number)             { return this.patch<TypeActivite>(`/types-activite/${id}/toggle`); }

  // ── Utilisateurs ──────────────────────────────────────────────────
  getUsers(p: { page?: number; size?: number; search?: string; role?: string } = {}) {
    const { page = 0, size = 20, search = '', role = '' } = p;
    const roleParam = role && role !== 'TOUS' ? `&role=${role}` : '';
    return this.get<Page<User>>(`/users?page=${page}&size=${size}&search=${encodeURIComponent(search)}${roleParam}`);
  }
  createUser(body: any)                      { return this.post<User>('/users', body); }
  changeUserRole(id: number, body: any)      { return this.patch<User>(`/users/${id}/role`, body); }
  toggleUser(id: number)                     { return this.patch<User>(`/users/${id}/toggle`); }
  deleteUser(id: number)                     { return this.delete<void>(`/users/${id}`); }
  changePassword(body: any)                  { return this.patch<{ token: string; refreshToken: string }>('/users/me/password', body); }

  // ── Rapports ──────────────────────────────────────────────────────────────
  downloadRapportActivitePdf(id: number)    { return this.http.get(`${this.base}/rapports/activite/${id}/pdf`,    { responseType: 'blob' }); }
  downloadRapportActiviteExcel(id: number)  { return this.http.get(`${this.base}/rapports/activite/${id}/excel`,  { responseType: 'blob' }); }
  downloadRapportAnnuelPdf(annee: number)   { return this.http.get(`${this.base}/rapports/annuel/${annee}/pdf`,   { responseType: 'blob' }); }
  downloadRapportAnnuelExcel(annee: number) { return this.http.get(`${this.base}/rapports/annuel/${annee}/excel`, { responseType: 'blob' }); }
  downloadMauvaisPayeursPdf()               { return this.http.get(`${this.base}/rapports/mauvais-payeurs/pdf`,   { responseType: 'blob' }); }
  downloadMauvaisPayeursExcel()             { return this.http.get(`${this.base}/rapports/mauvais-payeurs/excel`, { responseType: 'blob' }); }
}
