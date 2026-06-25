CREATE TABLE notification (
    id                 BIGINT AUTO_INCREMENT PRIMARY KEY,
    membre_id          BIGINT       COMMENT 'Référence au membre (sans FK pour éviter les contraintes sur table de log)',
    telephone          VARCHAR(20),
    email              VARCHAR(150),
    nom_membre         VARCHAR(200),
    canal              VARCHAR(20)  NOT NULL COMMENT 'SMS | WHATSAPP | EMAIL',
    message            TEXT         NOT NULL,
    fournisseur        VARCHAR(50)  COMMENT 'simule | africas-talking | orange | …',
    reference_externe  VARCHAR(255) COMMENT 'ID de transaction retourné par le fournisseur',
    statut             VARCHAR(20)  NOT NULL COMMENT 'SIMULE | ENVOYE | ECHEC',
    erreur             TEXT         COMMENT 'Message d erreur si statut = ECHEC',
    date_envoi         DATETIME     NOT NULL,
    created_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notif_membre  ON notification(membre_id);
CREATE INDEX idx_notif_statut  ON notification(statut);
CREATE INDEX idx_notif_canal   ON notification(canal);
CREATE INDEX idx_notif_date    ON notification(date_envoi);
