-- ============================================================
-- V2 : Table des dépenses par activité
-- ============================================================

CREATE TABLE depenses (
    id                    BIGINT AUTO_INCREMENT PRIMARY KEY,
    activite_id           BIGINT NOT NULL,
    libelle               VARCHAR(255) NOT NULL,
    categorie             ENUM('LOCATION','ACHAT_MATERIEL','RESTAURATION','TRANSPORT','SERVICE','COMMUNICATION','AUTRE') NOT NULL,
    montant               DECIMAL(12, 2) NOT NULL,
    date_depense          DATE NOT NULL,
    paye_par              VARCHAR(150),
    reference_justificatif VARCHAR(100),
    rembourse             BOOLEAN NOT NULL DEFAULT FALSE,
    notes                 TEXT,
    saisi_par             BIGINT,
    created_at            DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at            DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),

    CONSTRAINT fk_depense_activite FOREIGN KEY (activite_id) REFERENCES activites(id) ON DELETE CASCADE,

    INDEX idx_depense_activite  (activite_id),
    INDEX idx_depense_categorie (categorie),
    INDEX idx_depense_date      (date_depense)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
