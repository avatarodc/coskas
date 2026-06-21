-- ============================================================
-- V3 : Colonnes justificatif (fichier uploadé) sur les dépenses
-- ============================================================

ALTER TABLE depenses
    ADD COLUMN justificatif_nom_original VARCHAR(255)  NULL AFTER reference_justificatif,
    ADD COLUMN justificatif_chemin       VARCHAR(255)  NULL AFTER justificatif_nom_original,
    ADD COLUMN justificatif_type_mime    VARCHAR(100)  NULL AFTER justificatif_chemin;
