-- ============================================================
-- V10 : Backfill created_by_section_id pour les activités existantes
--       Les activités SECTION héritent de leur section cible comme propriétaire.
--       Les activités TOUS restent NULL (portée nationale uniquement).
-- ============================================================

UPDATE activites
SET created_by_section_id = cible_id
WHERE cible = 'SECTION'
  AND created_by_section_id IS NULL
  AND cible_id IS NOT NULL;
