package com.diotali.coskas.manager.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_log")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class AuditLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 60)
    private String action;
    @Column(length = 60)
    private String entityType;
    private Long entityId;
    @Column(length = 20)
    private String userTelephone;
    @Column(length = 30)
    private String userRole;
    @Column(columnDefinition = "TEXT")
    private String details;
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
    @PrePersist
    void prePersist() { this.createdAt = LocalDateTime.now(); }
}
