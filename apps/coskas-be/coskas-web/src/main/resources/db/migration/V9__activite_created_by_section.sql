-- ============================================================
-- V9 : Ajout de created_by_section_id sur les activités
--      NULL = créée par un utilisateur à portée nationale
--      NOT NULL = créée par un utilisateur d'une section précise
-- ============================================================

ALTER TABLE activites
    ADD COLUMN created_by_section_id BIGINT NULL AFTER created_by;
