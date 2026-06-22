-- ============================================================
-- COSKAS - Schéma initial v1
-- ============================================================

CREATE TABLE IF NOT EXISTS sections (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    code        VARCHAR(20) NOT NULL UNIQUE,
    nom         VARCHAR(150) NOT NULL,
    region      VARCHAR(100),
    type        ENUM('NATIONALE','REGIONALE','LOCALE') NOT NULL DEFAULT 'REGIONALE',
    parent_id   BIGINT,
    actif       TINYINT(1) NOT NULL DEFAULT 1,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_section_parent FOREIGN KEY (parent_id) REFERENCES sections(id)
);

CREATE TABLE IF NOT EXISTS categories_membre (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    code              VARCHAR(30) NOT NULL UNIQUE,
    libelle           VARCHAR(100) NOT NULL,
    description       TEXT,
    ordre_affichage   INT DEFAULT 0,
    actif             TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS users (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          ENUM('ADMIN','TRESORIER','SUPERVISEUR','COLLECTEUR','MEMBRE') NOT NULL,
    membre_id     BIGINT,
    actif         TINYINT(1) NOT NULL DEFAULT 1,
    deleted_at    DATETIME,
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS membres (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    nom           VARCHAR(100) NOT NULL,
    prenom        VARCHAR(100) NOT NULL,
    telephone     VARCHAR(20) NOT NULL UNIQUE,
    email         VARCHAR(255),
    adresse       VARCHAR(255),
    date_adhesion DATE,
    categorie_id  BIGINT NOT NULL,
    section_id    BIGINT NOT NULL,
    statut        ENUM('ACTIF','INACTIF','SUSPENDU') NOT NULL DEFAULT 'ACTIF',
    deleted_at    DATETIME,
    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by    BIGINT,
    CONSTRAINT fk_membre_categorie FOREIGN KEY (categorie_id) REFERENCES categories_membre(id),
    CONSTRAINT fk_membre_section   FOREIGN KEY (section_id)   REFERENCES sections(id),
    INDEX idx_membre_telephone (telephone),
    INDEX idx_membre_section   (section_id),
    INDEX idx_membre_categorie (categorie_id),
    INDEX idx_membre_statut    (statut)
);

CREATE TABLE IF NOT EXISTS types_activite (
    id                      BIGINT AUTO_INCREMENT PRIMARY KEY,
    code                    VARCHAR(50) NOT NULL UNIQUE,
    libelle                 VARCHAR(150) NOT NULL,
    description             TEXT,
    type_cotisation_defaut  ENUM('FIXE','VARIABLE','LIBRE') NOT NULL DEFAULT 'VARIABLE',
    montant_defaut          DECIMAL(15,2),
    actif                   TINYINT(1) NOT NULL DEFAULT 1,
    created_at              DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS activites (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    nom             VARCHAR(200) NOT NULL,
    description     TEXT,
    date_evenement  DATE,
    type_activite_id BIGINT NOT NULL,
    montant_defaut  DECIMAL(15,2),
    type_cotisation ENUM('FIXE','VARIABLE','LIBRE') NOT NULL,
    cible           ENUM('TOUS','SECTION','CATEGORIE') NOT NULL DEFAULT 'TOUS',
    cible_id        BIGINT,
    statut          ENUM('PLANIFIEE','OUVERTE','CLOTUREE') NOT NULL DEFAULT 'PLANIFIEE',
    created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by      BIGINT,
    CONSTRAINT fk_activite_type FOREIGN KEY (type_activite_id) REFERENCES types_activite(id),
    INDEX idx_activite_statut (statut),
    INDEX idx_activite_date   (date_evenement)
);

CREATE TABLE IF NOT EXISTS cotisations (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    membre_id           BIGINT NOT NULL,
    activite_id         BIGINT NOT NULL,
    montant_du          DECIMAL(15,2) NOT NULL,
    montant_paye        DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    montant_ajuste      DECIMAL(15,2),
    motif_ajustement    TEXT,
    date_echeance       DATE,
    statut              ENUM('EN_ATTENTE','PAYEE','PARTIELLE','EN_RETARD','DISPENSEE') NOT NULL DEFAULT 'EN_ATTENTE',
    dispense_motif      TEXT,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_cotisation_membre  FOREIGN KEY (membre_id)  REFERENCES membres(id),
    CONSTRAINT fk_cotisation_activite FOREIGN KEY (activite_id) REFERENCES activites(id),
    INDEX idx_cotisation_membre            (membre_id),
    INDEX idx_cotisation_activite          (activite_id),
    INDEX idx_cotisation_statut_echeance   (statut, date_echeance),
    INDEX idx_cotisation_statut            (statut)
);

CREATE TABLE IF NOT EXISTS paiements (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    reference           VARCHAR(50) NOT NULL UNIQUE,
    cotisation_id       BIGINT NOT NULL,
    montant_paye        DECIMAL(15,2) NOT NULL,
    date_paiement       DATETIME,
    mode                ENUM('WAVE','ORANGE_MONEY','VIREMENT_BANCAIRE','CASH') NOT NULL,
    statut              ENUM('INIT','EN_COURS','SUCCES','ECHOUE','ANNULE','EN_ATTENTE_CONFIRMATION') NOT NULL DEFAULT 'INIT',
    reference_externe   VARCHAR(255),
    collecteur_id       BIGINT,
    notes               TEXT,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_paiement_cotisation FOREIGN KEY (cotisation_id) REFERENCES cotisations(id),
    INDEX idx_paiement_cotisation    (cotisation_id),
    INDEX idx_paiement_statut        (statut),
    INDEX idx_paiement_reference_ext (reference_externe)
);

CREATE TABLE IF NOT EXISTS paiements_log (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    paiement_id  BIGINT NOT NULL,
    evenement    VARCHAR(100) NOT NULL,
    payload      TEXT,
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_plog_paiement FOREIGN KEY (paiement_id) REFERENCES paiements(id)
);

CREATE TABLE IF NOT EXISTS quittances (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    reference    VARCHAR(50) NOT NULL UNIQUE,
    paiement_id  BIGINT NOT NULL UNIQUE,
    montant      DECIMAL(15,2) NOT NULL,
    qr_code_data TEXT,
    print_count  INT NOT NULL DEFAULT 0,
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_quittance_paiement FOREIGN KEY (paiement_id) REFERENCES paiements(id)
);

CREATE TABLE IF NOT EXISTS notifications (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    membre_id           BIGINT NOT NULL,
    canal               ENUM('SMS','WHATSAPP','EMAIL') NOT NULL,
    message             TEXT NOT NULL,
    date_envoi          DATETIME,
    statut              ENUM('EN_ATTENTE','ENVOYE','ECHEC') NOT NULL DEFAULT 'EN_ATTENTE',
    nb_tentatives       INT NOT NULL DEFAULT 0,
    prochaine_tentative DATETIME,
    created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notif_membre FOREIGN KEY (membre_id) REFERENCES membres(id),
    INDEX idx_notification_statut (statut, prochaine_tentative)
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id      BIGINT,
    action       VARCHAR(100) NOT NULL,
    entity_type  VARCHAR(100) NOT NULL,
    entity_id    BIGINT,
    old_value    JSON,
    new_value    JSON,
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_audit_entity (entity_type, entity_id),
    INDEX idx_audit_user   (user_id)
);

-- Les données initiales sont dans V7__seed_data.sql
