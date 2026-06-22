-- ============================================================
-- V8 : Table des refresh tokens
--      Permet la révocation immédiate lors d'un logout,
--      d'une désactivation ou d'un changement de mot de passe.
-- ============================================================

CREATE TABLE IF NOT EXISTS user_tokens (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT NOT NULL,
    token      VARCHAR(36) NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    revoked    TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_utoken_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_utoken_token   (token),
    INDEX idx_utoken_user_id (user_id)
);
