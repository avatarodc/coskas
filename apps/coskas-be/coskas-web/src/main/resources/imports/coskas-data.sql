-- ============================================================
-- COSKAS — Données initiales / données de développement
-- ============================================================
-- Mot de passe commun (dev) : Passer@123
-- Hash BCrypt cost-4        : $2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6
--
-- Comptes disponibles :
--   admin@coskas.sn         → ADMIN       (portée nationale)
--   tresorier@coskas.sn     → TRESORIER   (portée nationale)
--   superviseur@coskas.sn   → SUPERVISEUR (portée nationale)
--   collecteur.dk@coskas.sn → COLLECTEUR  (portée = Section Dakar)
--   membre@coskas.sn        → MEMBRE      (lié à la fiche membre Ibrahima FALL)
--
-- NOTA : Un utilisateur n'a qu'un seul rôle système, mais peut être
-- lié à une fiche membre (membre_id) afin que ses propres cotisations
-- soient gérées dans le système (ex : le trésorier cotise aussi).
-- gestion_section_id = NULL → voit tout (portée nationale)
-- ============================================================

-- ── Structure organisationnelle ──────────────────────────────
INSERT IGNORE INTO sections (code, nom, region, type, parent_id) VALUES
('NATIONALE',    'COSKAS National',             'Tivaouane', 'NATIONALE', NULL);

-- Récupérer l'id de la section nationale pour en faire le parent
SET @id_nationale = (SELECT id FROM sections WHERE code = 'NATIONALE');

INSERT IGNORE INTO sections (code, nom, region, type, parent_id) VALUES
('TVA-SIEGE',   'Section Siège Tivaouane',     'Thiès',     'REGIONALE', @id_nationale),
('DAKAR',       'Section Dakar',               'Dakar',     'REGIONALE', @id_nationale),
('THIES',       'Section Thiès',               'Thiès',     'REGIONALE', @id_nationale),
('SAINT-LOUIS', 'Section Saint-Louis',         'Saint-Louis','REGIONALE', @id_nationale),
('KAOLACK',     'Section Kaolack',             'Kaolack',   'REGIONALE', @id_nationale);

SET @id_dakar    = (SELECT id FROM sections WHERE code = 'DAKAR');
SET @id_thies    = (SELECT id FROM sections WHERE code = 'THIES');
SET @id_tva      = (SELECT id FROM sections WHERE code = 'TVA-SIEGE');

INSERT IGNORE INTO sections (code, nom, region, type, parent_id) VALUES
('DK-PLATEAU',  'Dakar — Médina / Plateau',    'Dakar',     'LOCALE', @id_dakar),
('DK-PIKINE',   'Dakar — Pikine',              'Dakar',     'LOCALE', @id_dakar),
('DK-PARCELLES','Dakar — Parcelles Assainies', 'Dakar',     'LOCALE', @id_dakar),
('TVA-CENTRE',  'Tivaouane Centre',            'Thiès',     'LOCALE', @id_tva);

-- ── Catégories membres ───────────────────────────────────────
INSERT IGNORE INTO categories_membre (code, libelle, description, ordre_affichage) VALUES
('ACTIF_UNIFORME',  'Actif en uniforme',   'Membre déployé sur le terrain lors des événements', 1),
('SUPPORT',         'Membre support',       'Membre contributeur non déployé en uniforme',        2),
('HONNEUR',         'Membre d''honneur',    'Membre honoraire de l''organisation',                3),
('JEUNE',           'Section des jeunes',  'Membre de la section jeunesse COSKAS',               4),
('FONDATEUR',       'Membre fondateur',    'Membre ayant contribué à la création de COSKAS',     5);

-- ── Types d'activité ─────────────────────────────────────────
INSERT IGNORE INTO types_activite (code, libelle, type_cotisation_defaut, montant_defaut) VALUES
('COTISATION_ANNUELLE', 'Cotisation annuelle',       'FIXE',     10000.00),
('GAMOU',               'Gamou (Mawlid an-Nabî)',    'FIXE',     10000.00),
('HADARA',              'Hadara',                    'VARIABLE',  5000.00),
('ZIAR',                'Ziar',                      'VARIABLE',  5000.00),
('MARIAGE',             'Mariage d''un membre',      'VARIABLE',  5000.00),
('NAISSANCE',           'Naissance / Baptême (Aqîqa)','VARIABLE', 3000.00),
('DECES',               'Décès / Condoléances',      'VARIABLE',  3000.00),
('REUNION_MENSUELLE',   'Réunion mensuelle',          'FIXE',      2000.00),
('DON_VOLONTAIRE',      'Don volontaire',             'LIBRE',        0.00);

-- ── Membres de test ──────────────────────────────────────────
SET @cat_actif  = (SELECT id FROM categories_membre WHERE code = 'ACTIF_UNIFORME');
SET @cat_sup    = (SELECT id FROM categories_membre WHERE code = 'SUPPORT');
SET @cat_jeune  = (SELECT id FROM categories_membre WHERE code = 'JEUNE');
SET @cat_fond   = (SELECT id FROM categories_membre WHERE code = 'FONDATEUR');
SET @sec_nat    = (SELECT id FROM sections WHERE code = 'NATIONALE');
SET @sec_dakar  = (SELECT id FROM sections WHERE code = 'DAKAR');
SET @sec_tva    = (SELECT id FROM sections WHERE code = 'TVA-SIEGE');
SET @sec_dkplat = (SELECT id FROM sections WHERE code = 'DK-PLATEAU');

INSERT IGNORE INTO membres (nom, prenom, telephone, email, date_adhesion, categorie_id, section_id, statut) VALUES
-- Membres Tivaouane (siège)
('SY',        'Ababacar',     '+221771000001', 'president@coskas.sn',     '2010-01-15', @cat_fond,  @sec_tva,    'ACTIF'),
('BA',        'Moustapha',    '+221771000002', 'tresorier.tva@coskas.sn', '2010-03-01', @cat_actif, @sec_tva,    'ACTIF'),
('DIALLO',    'Ousmane',      '+221771000003', NULL,                      '2012-06-10', @cat_actif, @sec_tva,    'ACTIF'),
('NDOYE',     'Fatou',        '+221771000004', NULL,                      '2013-09-20', @cat_sup,   @sec_tva,    'ACTIF'),
-- Membres Dakar
('FALL',      'Ibrahima',     '+221772000001', 'ibrahima.fall@gmail.com', '2015-04-12', @cat_actif, @sec_dakar,  'ACTIF'),
('DIOUF',     'Mariama',      '+221772000002', NULL,                      '2016-07-08', @cat_sup,   @sec_dakar,  'ACTIF'),
('NDIAYE',    'Pape',         '+221772000003', NULL,                      '2017-01-25', @cat_jeune, @sec_dakar,  'ACTIF'),
('SECK',      'Aminata',      '+221772000004', NULL,                      '2018-05-30', @cat_actif, @sec_dkplat, 'ACTIF'),
('GUEYE',     'Cheikh',       '+221772000005', 'cheikh.gueye@coskas.sn',  '2019-11-14', @cat_actif, @sec_dakar,  'ACTIF'),
('DIOP',      'Rokhaya',      '+221772000006', NULL,                      '2020-02-28', @cat_sup,   @sec_dakar,  'INACTIF'),
-- Membres Nationale
('MBAYE',     'Serigne',      '+221770000001', NULL,                      '2011-08-01', @cat_fond,  @sec_nat,    'ACTIF'),
('THIAW',     'Mame Bousso',  '+221770000002', NULL,                      '2014-12-05', @cat_actif, @sec_nat,    'ACTIF');

-- ── Comptes utilisateurs ──────────────────────────────────────
-- ATTENTION : membre_id lié = l'utilisateur peut aussi PAYER des cotisations
-- gestion_section_id = NULL → périmètre national (voit tout)

SET @membre_ibrahima = (SELECT id FROM membres WHERE telephone = '+221772000001');
SET @membre_cheikh   = (SELECT id FROM membres WHERE telephone = '+221772000005');
SET @sec_dakar_id    = (SELECT id FROM sections WHERE code = 'DAKAR');

-- Supprimer le compte admin créé par V1 pour le recréer correctement
DELETE FROM users WHERE email = 'admin@coskas.sn';

INSERT IGNORE INTO users (email, password_hash, role, membre_id, gestion_section_id) VALUES
-- Admin national — pas lié à une fiche membre, voit tout
('admin@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'ADMIN', NULL, NULL),

-- Trésorier national — pas de section de gestion (périmètre national)
('tresorier@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'TRESORIER', NULL, NULL),

-- Superviseur national — lecture seule sur tout
('superviseur@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'SUPERVISEUR', NULL, NULL),

-- Collecteur Dakar — portée limitée à la section Dakar
('collecteur.dk@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'COLLECTEUR', NULL, @sec_dakar_id),

-- Compte membre — lié à la fiche d'Ibrahima FALL
-- => Ibrahima peut se connecter et consulter/payer ses propres cotisations
('membre@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'MEMBRE', @membre_ibrahima, NULL),

-- Compte Cheikh Gueye (ADMIN qui est aussi membre actif)
-- => Utile pour tester qu'un admin peut également avoir ses propres cotisations
('cheikh@coskas.sn',
 '$2a$04$cB0HtEYFvSJimRAMeDaHK.ceuw0zq2YlbRbfAV50LpYDkYzw/9IV6',
 'ADMIN', @membre_cheikh, NULL);

SELECT CONCAT('Sections      : ', COUNT(*)) AS info FROM sections      UNION ALL
SELECT CONCAT('Catégories    : ', COUNT(*))         FROM categories_membre UNION ALL
SELECT CONCAT('Types activité: ', COUNT(*))         FROM types_activite UNION ALL
SELECT CONCAT('Membres       : ', COUNT(*))         FROM membres        UNION ALL
SELECT CONCAT('Utilisateurs  : ', COUNT(*))         FROM users;
