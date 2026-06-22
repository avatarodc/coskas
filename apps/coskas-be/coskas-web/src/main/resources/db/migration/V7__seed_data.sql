-- ============================================================
-- V7 : Données de référence et données de test COSKAS
--
-- Couvre toutes les sections régionales et leurs sous-sections locales.
-- Mot de passe de tous les comptes : Passer@123
--
-- Structure :
--   NATIONALE
--   ├── TVA-SIEGE  (Tivaouane)
--   │     ├── TVA-MEDINA
--   │     └── TVA-BANLIEUE
--   ├── DAKAR
--   │     ├── DKR-PLATEAU
--   │     ├── DKR-MEDINA
--   │     ├── DKR-HLM
--   │     ├── GUEDIAWAYE
--   │     └── PIKINE
--   └── THIES
--         ├── THIES-CENTRE
--         └── THIES-EST
-- ============================================================

-- ─── 1. Catégories de membres ───────────────────────────────
INSERT IGNORE INTO categories_membre (code, libelle, description, ordre_affichage) VALUES
('ACTIF_UNIFORME', 'Actif en uniforme',  'Membre déployé sur le terrain lors des événements', 1),
('SUPPORT',        'Membre support',      'Membre contributeur non déployé en uniforme',        2),
('HONNEUR',        'Membre d''honneur',   'Membre honoraire de l''organisation',                3),
('JEUNE',          'Section des jeunes',  'Membre de la section jeunesse COSKAS',               4);

-- ─── 2. Types d'activité ────────────────────────────────────
INSERT IGNORE INTO types_activite (code, libelle, type_cotisation_defaut, montant_defaut) VALUES
('COTISATION_ANNUELLE', 'Cotisation annuelle',    'FIXE',     10000.00),
('GAMOU',               'Gamou (Mawlid)',          'FIXE',     10000.00),
('HADARA',              'Hadara',                  'VARIABLE',  5000.00),
('MARIAGE',             'Mariage d''un membre',    'VARIABLE',  5000.00),
('NAISSANCE',           'Naissance / Baptême',     'VARIABLE',  3000.00),
('DECES',               'Décès / Condoléances',    'VARIABLE',  3000.00),
('REUNION_MENSUELLE',   'Réunion mensuelle',        'FIXE',      2000.00),
('DON_VOLONTAIRE',      'Don volontaire',           'LIBRE',        0.00);

-- ─── 3. Sections ────────────────────────────────────────────

-- Nationale
INSERT IGNORE INTO sections (code, nom, region, type) VALUES
('NATIONALE', 'COSKAS National', 'Tivaouane', 'NATIONALE');

-- Régionales — on lit l'id de NATIONALE dans une variable (MySQL 8.3 interdit
-- de lire et écrire la même table dans un seul INSERT ... VALUES)
SET @nationale_id = (SELECT id FROM sections WHERE code = 'NATIONALE');
INSERT IGNORE INTO sections (code, nom, region, type, parent_id) VALUES
('TVA-SIEGE', 'Section Siège Tivaouane', 'Tivaouane', 'REGIONALE', @nationale_id),
('DAKAR',     'Section Dakar',           'Dakar',      'REGIONALE', @nationale_id),
('THIES',     'Section Thiès',           'Thiès',      'REGIONALE', @nationale_id);

-- Locales — Tivaouane Siège
SET @tva_siege_id = (SELECT id FROM sections WHERE code = 'TVA-SIEGE');
INSERT IGNORE INTO sections (code, nom, region, type, parent_id) VALUES
('TVA-MEDINA',   'Tivaouane Médina',   'Tivaouane', 'LOCALE', @tva_siege_id),
('TVA-BANLIEUE', 'Tivaouane Banlieue', 'Tivaouane', 'LOCALE', @tva_siege_id);

-- Locales — Dakar
SET @dakar_id = (SELECT id FROM sections WHERE code = 'DAKAR');
INSERT IGNORE INTO sections (code, nom, region, type, parent_id) VALUES
('DKR-PLATEAU', 'Dakar Plateau', 'Dakar', 'LOCALE', @dakar_id),
('DKR-MEDINA',  'Dakar Médina',  'Dakar', 'LOCALE', @dakar_id),
('DKR-HLM',     'Dakar HLM',     'Dakar', 'LOCALE', @dakar_id),
('GUEDIAWAYE',  'Guédiawaye',    'Dakar', 'LOCALE', @dakar_id),
('PIKINE',      'Pikine',        'Dakar', 'LOCALE', @dakar_id);

-- Locales — Thiès
SET @thies_id = (SELECT id FROM sections WHERE code = 'THIES');
INSERT IGNORE INTO sections (code, nom, region, type, parent_id) VALUES
('THIES-CENTRE', 'Thiès Centre', 'Thiès', 'LOCALE', @thies_id),
('THIES-EST',    'Thiès Est',    'Thiès', 'LOCALE', @thies_id);

-- ─── 4. Membres ─────────────────────────────────────────────

-- ╔══════════════════════════════════════════════╗
-- ║  TIVAOUANE SIÈGE                             ║
-- ╚══════════════════════════════════════════════╝

-- Bureau régional Siège
INSERT IGNORE INTO membres (nom, prenom, telephone, email, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('MBAYE',  'Ibrahima', '772200001', 'ibrahima.mbaye@coskas.sn', 'Tivaouane Centre', '2017-01-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'TVA-SIEGE'), 'ACTIF'),
('DIALLO', 'Sokhna',   '772200002', 'sokhna.diallo@coskas.sn',  'Tivaouane Centre', '2017-01-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'TVA-SIEGE'), 'ACTIF');

-- Bureau local — TVA-MEDINA
INSERT IGNORE INTO membres (nom, prenom, telephone, email, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('GUEYE',  'Omar',    '772200011', 'omar.gueye@coskas.sn',    'Tivaouane Médina', '2019-03-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'TVA-MEDINA'), 'ACTIF'),
('DIOUF',  'Fatou',   '772200012', 'fatou.diouf@coskas.sn',   'Tivaouane Médina', '2019-03-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'TVA-MEDINA'), 'ACTIF'),
('NIANE',  'Abdou',   '772200013', NULL,                       'Tivaouane Médina', '2020-01-10',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'TVA-MEDINA'), 'ACTIF');

-- Bureau local — TVA-BANLIEUE
INSERT IGNORE INTO membres (nom, prenom, telephone, email, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('THIAM',  'Pape',    '772200021', 'pape.thiam@coskas.sn',    'Tivaouane Banlieue', '2019-03-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'TVA-BANLIEUE'), 'ACTIF'),
('SARR',   'Mariama', '772200022', 'mariama.sarr@coskas.sn',  'Tivaouane Banlieue', '2019-03-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'TVA-BANLIEUE'), 'ACTIF'),
('FALL',   'Ousmane', '772200023', NULL,                       'Tivaouane Banlieue', '2020-02-15',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'TVA-BANLIEUE'), 'ACTIF');

-- Membres réguliers Siège
INSERT IGNORE INTO membres (nom, prenom, telephone, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('WADE',   'Cheikh',   '772200101', 'Tivaouane Centre',  '2021-05-10',
  (SELECT id FROM categories_membre WHERE code = 'HONNEUR'),
  (SELECT id FROM sections WHERE code = 'TVA-SIEGE'), 'ACTIF'),
('SECK',   'Aissatou', '772200102', 'Tivaouane Médina',  '2022-08-20',
  (SELECT id FROM categories_membre WHERE code = 'JEUNE'),
  (SELECT id FROM sections WHERE code = 'TVA-MEDINA'), 'ACTIF'),
('BA',     'Moussa',   '772200103', 'Tivaouane Banlieue','2023-01-05',
  (SELECT id FROM categories_membre WHERE code = 'SUPPORT'),
  (SELECT id FROM sections WHERE code = 'TVA-BANLIEUE'), 'ACTIF');

-- ╔══════════════════════════════════════════════╗
-- ║  DAKAR                                       ║
-- ╚══════════════════════════════════════════════╝

-- Bureau régional Dakar
INSERT IGNORE INTO membres (nom, prenom, telephone, email, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('DIOP',  'Moussa',   '771100001', 'moussa.diop@coskas.sn',   'Plateau, Dakar', '2018-01-10',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'DAKAR'), 'ACTIF'),
('FALL',  'Ibrahima', '771100002', 'ibrahima.fall@coskas.sn', 'Médina, Dakar',  '2018-01-10',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'DAKAR'), 'ACTIF');

-- Bureau local — DKR-PLATEAU
INSERT IGNORE INTO membres (nom, prenom, telephone, email, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('NIANG', 'Babacar',   '771100011', 'babacar.niang@coskas.sn',   'Plateau, Dakar', '2019-06-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'DKR-PLATEAU'), 'ACTIF'),
('CISSE', 'Fatoumata', '771100012', 'fatoumata.cisse@coskas.sn', 'Plateau, Dakar', '2019-06-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'DKR-PLATEAU'), 'ACTIF'),
('LY',    'Seydou',    '771100013', NULL,                         'Plateau, Dakar', '2020-02-15',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'DKR-PLATEAU'), 'ACTIF');

-- Bureau local — DKR-MEDINA
INSERT IGNORE INTO membres (nom, prenom, telephone, email, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('NDOYE', 'Modou',   '771100021', 'modou.ndoye@coskas.sn',  'Médina, Dakar', '2019-06-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'DKR-MEDINA'), 'ACTIF'),
('KANE',  'Rokhaya', '771100022', 'rokhaya.kane@coskas.sn', 'Médina, Dakar', '2019-06-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'DKR-MEDINA'), 'ACTIF'),
('BADJI', 'Aliou',   '771100023', NULL,                      'Médina, Dakar', '2020-03-10',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'DKR-MEDINA'), 'ACTIF');

-- Bureau local — DKR-HLM
INSERT IGNORE INTO membres (nom, prenom, telephone, email, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('FAYE',   'Tidiane', '771100031', 'tidiane.faye@coskas.sn',  'HLM, Dakar', '2019-06-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'DKR-HLM'), 'ACTIF'),
('DIAGNE', 'Ndèye',   '771100032', 'ndeye.diagne@coskas.sn', 'HLM, Dakar', '2019-06-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'DKR-HLM'), 'ACTIF'),
('TALL',   'Lamine',  '771100033', NULL,                       'HLM, Dakar', '2020-04-20',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'DKR-HLM'), 'ACTIF');

-- Bureau local — GUEDIAWAYE
INSERT IGNORE INTO membres (nom, prenom, telephone, email, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('SAMB',  'Serigne', '771100041', 'serigne.samb@coskas.sn', 'Guédiawaye', '2019-06-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'GUEDIAWAYE'), 'ACTIF'),
('NDIAYE','Awa',     '771100042', 'awa.ndiaye@coskas.sn',   'Guédiawaye', '2019-06-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'GUEDIAWAYE'), 'ACTIF'),
('DIOUF', 'Papa',    '771100043', NULL,                      'Guédiawaye', '2020-05-05',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'GUEDIAWAYE'), 'ACTIF');

-- Bureau local — PIKINE
INSERT IGNORE INTO membres (nom, prenom, telephone, email, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('SALL',  'Oumar',   '771100051', 'oumar.sall@coskas.sn',  'Pikine', '2019-06-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'PIKINE'), 'ACTIF'),
('BARRY', 'Binta',   '771100052', 'binta.barry@coskas.sn', 'Pikine', '2019-06-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'PIKINE'), 'ACTIF'),
('SYLLA', 'Mamadou', '771100053', NULL,                     'Pikine', '2020-06-12',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'PIKINE'), 'ACTIF');

-- Membres réguliers Dakar
INSERT IGNORE INTO membres (nom, prenom, telephone, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('THIAM', 'Omar',      '771100101', 'Plateau, Dakar', '2021-03-15',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'DKR-PLATEAU'), 'ACTIF'),
('SARR',  'Abdoulaye', '771100102', 'Plateau, Dakar', '2021-09-20',
  (SELECT id FROM categories_membre WHERE code = 'HONNEUR'),
  (SELECT id FROM sections WHERE code = 'DKR-PLATEAU'), 'ACTIF'),
('WADE',  'Aminata',   '771100103', 'Médina, Dakar',  '2022-01-08',
  (SELECT id FROM categories_membre WHERE code = 'JEUNE'),
  (SELECT id FROM sections WHERE code = 'DKR-MEDINA'), 'ACTIF'),
('SOW',   'Adja',      '771100104', 'Médina, Dakar',  '2022-06-14',
  (SELECT id FROM categories_membre WHERE code = 'SUPPORT'),
  (SELECT id FROM sections WHERE code = 'DKR-MEDINA'), 'ACTIF'),
('GAYE',  'Cheikh',    '771100105', 'HLM, Dakar',     '2021-11-30',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'DKR-HLM'), 'ACTIF'),
('MBAYE', 'Aissatou',  '771100106', 'Guédiawaye',     '2023-02-25',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'GUEDIAWAYE'), 'ACTIF'),
('BA',    'Ousmane',   '771100107', 'Pikine Nord',    '2023-07-05',
  (SELECT id FROM categories_membre WHERE code = 'JEUNE'),
  (SELECT id FROM sections WHERE code = 'PIKINE'), 'ACTIF'),
('TOURE', 'Mariama',   '771100108', 'Pikine Ouest',   '2024-01-10',
  (SELECT id FROM categories_membre WHERE code = 'SUPPORT'),
  (SELECT id FROM sections WHERE code = 'PIKINE'), 'ACTIF');

-- ╔══════════════════════════════════════════════╗
-- ║  THIÈS                                       ║
-- ╚══════════════════════════════════════════════╝

-- Bureau régional Thiès
INSERT IGNORE INTO membres (nom, prenom, telephone, email, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('TOURE', 'Cheikh',  '773300001', 'cheikh.toure@coskas.sn', 'Thiès Centre', '2018-02-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'THIES'), 'ACTIF'),
('BA',    'Ndèye',   '773300002', 'ndeye.ba@coskas.sn',     'Thiès Centre', '2018-02-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'THIES'), 'ACTIF');

-- Bureau local — THIES-CENTRE
INSERT IGNORE INTO membres (nom, prenom, telephone, email, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('FAYE',  'Babacar', '773300011', 'babacar.faye@coskas.sn',  'Thiès Centre', '2019-09-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'THIES-CENTRE'), 'ACTIF'),
('NDAW',  'Rokhaya', '773300012', 'rokhaya.ndaw@coskas.sn',  'Thiès Centre', '2019-09-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'THIES-CENTRE'), 'ACTIF'),
('SALL',  'Lamine',  '773300013', NULL,                       'Thiès Centre', '2020-07-20',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'THIES-CENTRE'), 'ACTIF');

-- Bureau local — THIES-EST
INSERT IGNORE INTO membres (nom, prenom, telephone, email, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('BADJI', 'Moussa',  '773300021', 'moussa.badji@coskas.sn', 'Thiès Est', '2019-09-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'THIES-EST'), 'ACTIF'),
('KANE',  'Awa',     '773300022', 'awa.kane@coskas.sn',     'Thiès Est', '2019-09-01',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'THIES-EST'), 'ACTIF'),
('LY',    'Serigne', '773300023', NULL,                      'Thiès Est', '2020-08-05',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'THIES-EST'), 'ACTIF');

-- Membres réguliers Thiès
INSERT IGNORE INTO membres (nom, prenom, telephone, adresse, date_adhesion, categorie_id, section_id, statut) VALUES
('DIOP',  'Fatima',  '773300101', 'Thiès Centre', '2021-04-10',
  (SELECT id FROM categories_membre WHERE code = 'JEUNE'),
  (SELECT id FROM sections WHERE code = 'THIES-CENTRE'), 'ACTIF'),
('NDIAYE','Assane',  '773300102', 'Thiès Est',    '2022-09-15',
  (SELECT id FROM categories_membre WHERE code = 'SUPPORT'),
  (SELECT id FROM sections WHERE code = 'THIES-EST'), 'ACTIF'),
('GUEYE', 'Maimouna','773300103', 'Thiès Centre', '2023-03-20',
  (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME'),
  (SELECT id FROM sections WHERE code = 'THIES-CENTRE'), 'ACTIF');

-- ─── 5. Comptes utilisateurs ─────────────────────────────────
-- Mot de passe : Passer@123

-- ── Admin national (scope global — NULL = voit tout) ──
INSERT IGNORE INTO users (email, password_hash, role, must_change_password) VALUES
('admin@coskas.sn', '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6', 'ADMIN', 0);

-- ╔══════════════════════════════════════════════╗
-- ║  COMPTES — TIVAOUANE SIÈGE                   ║
-- ╚══════════════════════════════════════════════╝

INSERT IGNORE INTO users (email, password_hash, role, membre_id, gestion_section_id, must_change_password) VALUES
('president.siege@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'SUPERVISEUR', (SELECT id FROM membres WHERE telephone = '772200001'),
 (SELECT id FROM sections WHERE code = 'TVA-SIEGE'), 1),
('tresorier.siege@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'TRESORIER', (SELECT id FROM membres WHERE telephone = '772200002'),
 (SELECT id FROM sections WHERE code = 'TVA-SIEGE'), 1),
-- TVA-MEDINA
('president.tva-medina@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'SUPERVISEUR', (SELECT id FROM membres WHERE telephone = '772200011'),
 (SELECT id FROM sections WHERE code = 'TVA-MEDINA'), 1),
('tresorier.tva-medina@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'TRESORIER', (SELECT id FROM membres WHERE telephone = '772200012'),
 (SELECT id FROM sections WHERE code = 'TVA-MEDINA'), 1),
('collecteur.tva-medina@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'COLLECTEUR', (SELECT id FROM membres WHERE telephone = '772200013'),
 (SELECT id FROM sections WHERE code = 'TVA-MEDINA'), 1),
-- TVA-BANLIEUE
('president.tva-banlieue@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'SUPERVISEUR', (SELECT id FROM membres WHERE telephone = '772200021'),
 (SELECT id FROM sections WHERE code = 'TVA-BANLIEUE'), 1),
('tresorier.tva-banlieue@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'TRESORIER', (SELECT id FROM membres WHERE telephone = '772200022'),
 (SELECT id FROM sections WHERE code = 'TVA-BANLIEUE'), 1),
('collecteur.tva-banlieue@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'COLLECTEUR', (SELECT id FROM membres WHERE telephone = '772200023'),
 (SELECT id FROM sections WHERE code = 'TVA-BANLIEUE'), 1);

-- ╔══════════════════════════════════════════════╗
-- ║  COMPTES — DAKAR                             ║
-- ╚══════════════════════════════════════════════╝

INSERT IGNORE INTO users (email, password_hash, role, membre_id, gestion_section_id, must_change_password) VALUES
-- Régional Dakar
('president.dakar@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'SUPERVISEUR', (SELECT id FROM membres WHERE telephone = '771100001'),
 (SELECT id FROM sections WHERE code = 'DAKAR'), 1),
('tresorier.dakar@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'TRESORIER', (SELECT id FROM membres WHERE telephone = '771100002'),
 (SELECT id FROM sections WHERE code = 'DAKAR'), 1),
-- DKR-PLATEAU
('president.plateau@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'SUPERVISEUR', (SELECT id FROM membres WHERE telephone = '771100011'),
 (SELECT id FROM sections WHERE code = 'DKR-PLATEAU'), 1),
('tresorier.plateau@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'TRESORIER', (SELECT id FROM membres WHERE telephone = '771100012'),
 (SELECT id FROM sections WHERE code = 'DKR-PLATEAU'), 1),
('collecteur.plateau@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'COLLECTEUR', (SELECT id FROM membres WHERE telephone = '771100013'),
 (SELECT id FROM sections WHERE code = 'DKR-PLATEAU'), 1),
-- DKR-MEDINA
('president.medina@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'SUPERVISEUR', (SELECT id FROM membres WHERE telephone = '771100021'),
 (SELECT id FROM sections WHERE code = 'DKR-MEDINA'), 1),
('tresorier.medina@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'TRESORIER', (SELECT id FROM membres WHERE telephone = '771100022'),
 (SELECT id FROM sections WHERE code = 'DKR-MEDINA'), 1),
('collecteur.medina@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'COLLECTEUR', (SELECT id FROM membres WHERE telephone = '771100023'),
 (SELECT id FROM sections WHERE code = 'DKR-MEDINA'), 1),
-- DKR-HLM
('president.hlm@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'SUPERVISEUR', (SELECT id FROM membres WHERE telephone = '771100031'),
 (SELECT id FROM sections WHERE code = 'DKR-HLM'), 1),
('tresorier.hlm@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'TRESORIER', (SELECT id FROM membres WHERE telephone = '771100032'),
 (SELECT id FROM sections WHERE code = 'DKR-HLM'), 1),
('collecteur.hlm@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'COLLECTEUR', (SELECT id FROM membres WHERE telephone = '771100033'),
 (SELECT id FROM sections WHERE code = 'DKR-HLM'), 1),
-- GUEDIAWAYE
('president.guediawaye@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'SUPERVISEUR', (SELECT id FROM membres WHERE telephone = '771100041'),
 (SELECT id FROM sections WHERE code = 'GUEDIAWAYE'), 1),
('tresorier.guediawaye@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'TRESORIER', (SELECT id FROM membres WHERE telephone = '771100042'),
 (SELECT id FROM sections WHERE code = 'GUEDIAWAYE'), 1),
('collecteur.guediawaye@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'COLLECTEUR', (SELECT id FROM membres WHERE telephone = '771100043'),
 (SELECT id FROM sections WHERE code = 'GUEDIAWAYE'), 1),
-- PIKINE
('president.pikine@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'SUPERVISEUR', (SELECT id FROM membres WHERE telephone = '771100051'),
 (SELECT id FROM sections WHERE code = 'PIKINE'), 1),
('tresorier.pikine@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'TRESORIER', (SELECT id FROM membres WHERE telephone = '771100052'),
 (SELECT id FROM sections WHERE code = 'PIKINE'), 1),
('collecteur.pikine@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'COLLECTEUR', (SELECT id FROM membres WHERE telephone = '771100053'),
 (SELECT id FROM sections WHERE code = 'PIKINE'), 1);

-- ╔══════════════════════════════════════════════╗
-- ║  COMPTES — THIÈS                             ║
-- ╚══════════════════════════════════════════════╝

INSERT IGNORE INTO users (email, password_hash, role, membre_id, gestion_section_id, must_change_password) VALUES
-- Régional Thiès
('president.thies@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'SUPERVISEUR', (SELECT id FROM membres WHERE telephone = '773300001'),
 (SELECT id FROM sections WHERE code = 'THIES'), 1),
('tresorier.thies@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'TRESORIER', (SELECT id FROM membres WHERE telephone = '773300002'),
 (SELECT id FROM sections WHERE code = 'THIES'), 1),
-- THIES-CENTRE
('president.thies-centre@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'SUPERVISEUR', (SELECT id FROM membres WHERE telephone = '773300011'),
 (SELECT id FROM sections WHERE code = 'THIES-CENTRE'), 1),
('tresorier.thies-centre@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'TRESORIER', (SELECT id FROM membres WHERE telephone = '773300012'),
 (SELECT id FROM sections WHERE code = 'THIES-CENTRE'), 1),
('collecteur.thies-centre@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'COLLECTEUR', (SELECT id FROM membres WHERE telephone = '773300013'),
 (SELECT id FROM sections WHERE code = 'THIES-CENTRE'), 1),
-- THIES-EST
('president.thies-est@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'SUPERVISEUR', (SELECT id FROM membres WHERE telephone = '773300021'),
 (SELECT id FROM sections WHERE code = 'THIES-EST'), 1),
('tresorier.thies-est@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'TRESORIER', (SELECT id FROM membres WHERE telephone = '773300022'),
 (SELECT id FROM sections WHERE code = 'THIES-EST'), 1),
('collecteur.thies-est@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'COLLECTEUR', (SELECT id FROM membres WHERE telephone = '773300023'),
 (SELECT id FROM sections WHERE code = 'THIES-EST'), 1);
