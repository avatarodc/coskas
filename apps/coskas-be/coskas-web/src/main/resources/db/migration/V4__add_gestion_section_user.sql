-- ============================================================
-- V4 : Ajout du périmètre de gestion sur les utilisateurs
--      NULL  = portée nationale (voit tout)
--      non-NULL = portée restreinte à cette section et ses enfants
-- ============================================================

ALTER TABLE users
    ADD COLUMN gestion_section_id BIGINT NULL AFTER membre_id,
    ADD CONSTRAINT fk_user_gestion_section
        FOREIGN KEY (gestion_section_id) REFERENCES sections(id) ON DELETE SET NULL;

-- L'admin national n'a pas de section de gestion (NULL = voit tout)
-- Les trésoriers/présidents régionaux et locaux seront mis à jour via l'interface
