-- ============================================================
-- COSKAS - Initialisation base de données locale (dev)
-- Exécuter une seule fois en tant que root MySQL
-- ============================================================

CREATE DATABASE IF NOT EXISTS coskas
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Crée l'utilisateur coskas (s'il n'existe pas déjà)
CREATE USER IF NOT EXISTS 'coskas'@'localhost' IDENTIFIED BY 'coskas';
CREATE USER IF NOT EXISTS 'coskas'@'%'         IDENTIFIED BY 'coskas';

-- Donne tous les droits sur la base coskas
GRANT ALL PRIVILEGES ON coskas.* TO 'coskas'@'localhost';
GRANT ALL PRIVILEGES ON coskas.* TO 'coskas'@'%';

FLUSH PRIVILEGES;

SELECT 'Base coskas initialisée avec succès.' AS statut;
