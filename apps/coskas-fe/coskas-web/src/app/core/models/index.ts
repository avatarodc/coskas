// ── Auth ──────────────────────────────────────────────────────────
export interface LoginRequest  { telephone: string; password: string; }
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  telephone: string;
  email?: string;
  role: RoleUser;
  userId: number;
  membreId?: number;
  sectionId?: number;
  mustChangePassword?: boolean;
}

export type RoleUser = 'ADMIN' | 'ADMIN_REGIONAL' | 'ADMIN_SECTION' | 'TRESORIER' | 'SUPERVISEUR' | 'COLLECTEUR' | 'MEMBRE';

// ── Section ───────────────────────────────────────────────────────
export type TypeSection = 'NATIONALE' | 'REGIONALE' | 'LOCALE';
export interface Section {
  id: number;
  code: string;
  nom: string;
  region?: string;
  type: TypeSection;
  actif: boolean;
  parentId?: number;
  parentCode?: string;
  parentNom?: string;
}

// ── Catégorie membre ─────────────────────────────────────────────
export interface CategorieMembre {
  id: number;
  code: string;
  libelle: string;
  description?: string;
  ordreAffichage: number;
}

// ── Membre (flat DTO) ─────────────────────────────────────────────
export type StatutMembre = 'ACTIF' | 'INACTIF' | 'SUSPENDU';
export interface Membre {
  id: number;
  nom: string;
  prenom: string;
  telephone: string;
  email?: string;
  adresse?: string;
  dateAdhesion: string;
  statut: StatutMembre;
  sectionId?: number;
  sectionCode?: string;
  sectionNom?: string;
  sectionType?: string;
  categorieId?: number;
  categorieCode?: string;
  categorieLibelle?: string;
}

// ── Type activité ─────────────────────────────────────────────────
export type TypeCotisation = 'FIXE' | 'VARIABLE' | 'LIBRE';
export interface TypeActivite {
  id: number;
  code: string;
  libelle: string;
  description?: string;
  typeCotisationDefaut: TypeCotisation;
  montantDefaut: number;
  actif: boolean;
}

// ── Activité (flat DTO) ───────────────────────────────────────────
export type StatutActivite = 'PLANIFIEE' | 'OUVERTE' | 'CLOTUREE';
export type CibleActivite = 'TOUS' | 'SECTION' | 'CATEGORIE';
export interface Activite {
  id: number;
  nom: string;
  description?: string;
  dateEvenement: string;
  typeCotisation: TypeCotisation;
  cible: CibleActivite;
  cibleId?: number;
  montantDefaut: number;
  statut: StatutActivite;
  createdAt?: string;
  typeActiviteId?: number;
  typeActiviteCode?: string;
  typeActiviteLibelle?: string;
  createdBySectionId?: number | null;
}

// ── Cotisation (flat DTO) ─────────────────────────────────────────
export type StatutCotisation = 'EN_ATTENTE' | 'PAYEE' | 'PARTIELLE' | 'EN_RETARD' | 'DISPENSEE';
export interface Cotisation {
  id: number;
  montantDu: number;
  montantPaye: number;
  montantRestant: number;
  montantAjuste?: number;
  motifAjustement?: string;
  dateEcheance?: string;
  statut: StatutCotisation;
  dispenseMotif?: string;
  typeCotisation?: string;
  membreId?: number;
  membreNom?: string;
  membrePrenom?: string;
  membreTelephone?: string;
  membreSectionNom?: string;
  activiteId?: number;
  activiteNom?: string;
}

// ── Paiement (flat DTO) ───────────────────────────────────────────
export type ModePaiement = 'WAVE' | 'ORANGE_MONEY' | 'VIREMENT_BANCAIRE' | 'CASH';
export type StatutPaiement = 'INIT' | 'EN_COURS' | 'SUCCES' | 'ECHOUE' | 'ANNULE' | 'EN_ATTENTE_CONFIRMATION';
export interface Paiement {
  id: number;
  reference?: string;
  montantPaye: number;
  datePaiement?: string;
  mode: ModePaiement;
  statut: StatutPaiement;
  referenceExterne?: string;
  notes?: string;
  cotisationId?: number;
  membreId?: number;
  membreNom?: string;
  membrePrenom?: string;
  activiteNom?: string;
  collecteurId?: number;
  collecteurEmail?: string;
  collecteurRole?: string;
}

// ── Dépense (flat DTO) ────────────────────────────────────────────
export type CategorieDepense = 'LOCATION' | 'ACHAT_MATERIEL' | 'RESTAURATION' | 'TRANSPORT' | 'SERVICE' | 'COMMUNICATION' | 'AUTRE';
export interface Depense {
  id: number;
  libelle: string;
  categorie: CategorieDepense;
  montant: number;
  dateDepense: string;
  payePar?: string;
  referenceJustificatif?: string;
  justificatifNomOriginal?: string;
  justificatifChemin?: string;
  rembourse: boolean;
  notes?: string;
  activiteId?: number;
  activiteNom?: string;
}

// ── Mauvais payeurs ───────────────────────────────────────────────
export interface MauvaisPayeurDto {
  membreId: number;
  nomComplet: string;
  telephone?: string;
  section?: string;
  nomActivite: string;
  montantRestant: number;
  joursRetard: number;
}

// ── Dashboard ─────────────────────────────────────────────────────
export interface DashboardStats {
  annee: number;
  totalMembresActifs: number;
  totalActivites: number;
  totalCotisationsEnAttente: number;
  totalCotisationsPartielles: number;
  totalCotisationsPayees: number;
  totalCotisationsEnRetard: number;
  totalCotisationsDispensees: number;
  montantTotalDu: number;
  montantTotalCollecte: number;
  montantTotalDepenses: number;
  soldeGlobal: number;
  tauxRecouvrement: number;
}

// ── Utilisateur système ───────────────────────────────────────────
export interface User {
  id: number;
  telephone: string;
  email?: string;
  role: RoleUser;
  actif: boolean;
  membreId?: number;
  membreNom?: string;
  gestionSectionId?: number;
  gestionSectionNom?: string;
  createdAt?: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  role: RoleUser;
  membreId?: number;
  gestionSectionId?: number;
}

// ── Pagination ────────────────────────────────────────────────────
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
