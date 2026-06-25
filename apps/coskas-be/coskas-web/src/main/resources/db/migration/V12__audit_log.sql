CREATE TABLE audit_log (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    action      VARCHAR(60)  NOT NULL,
    entity_type VARCHAR(60),
    entity_id   BIGINT,
    user_telephone VARCHAR(20),
    user_role   VARCHAR(30),
    details     TEXT,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_audit_entity   ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_user     ON audit_log(user_telephone);
CREATE INDEX idx_audit_created  ON audit_log(created_at);
