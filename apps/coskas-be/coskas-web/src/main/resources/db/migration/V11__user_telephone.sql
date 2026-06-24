-- ============================================================
-- V11 : Ajout du champ telephone sur users (login par tél)
--
-- Avant : login = email (NOT NULL)
-- Après : login = telephone (NOT NULL UNIQUE), email optionnel
-- ============================================================

-- 1. Rendre email nullable (il devient un champ de notification uniquement)
ALTER TABLE users MODIFY COLUMN email VARCHAR(255) NULL;

-- 2. Ajouter telephone (nullable pour l'instant, on backfille avant de mettre NOT NULL)
ALTER TABLE users ADD COLUMN telephone VARCHAR(20) NULL AFTER email;

-- 3. Backfill : copier le téléphone depuis la table membres pour les utilisateurs liés
UPDATE users u
    JOIN membres m ON u.membre_id = m.id
SET u.telephone = m.telephone
WHERE u.telephone IS NULL AND u.membre_id IS NOT NULL;

-- 4. Admin national : téléphone de test (n'a pas de membre lié)
UPDATE users SET telephone = '700000000' WHERE email = 'admin@coskas.sn' AND telephone IS NULL;

-- 5. Pour tout compte restant sans téléphone : générer un placeholder unique
--    (cas improbable hors seed, mais sécurité)
UPDATE users SET telephone = CONCAT('000', id) WHERE telephone IS NULL;

-- 6. Unicité + NOT NULL maintenant que tous les comptes ont un téléphone
ALTER TABLE users MODIFY COLUMN telephone VARCHAR(20) NOT NULL;
ALTER TABLE users ADD CONSTRAINT uq_users_telephone UNIQUE (telephone);

-- 7. Index pour les lookups par téléphone (l'UNIQUE constraint crée déjà un index,
--    pas besoin d'un index supplémentaire)
