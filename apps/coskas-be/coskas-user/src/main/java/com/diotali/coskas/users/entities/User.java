package com.diotali.coskas.users.entities;

import com.diotali.coskas.core.enums.RoleUser;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Identifiant de connexion — numéro de téléphone (unique). */
    @Column(unique = true, nullable = false)
    private String telephone;

    /** Email optionnel — uniquement pour notifications. */
    @Column(unique = true)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RoleUser role;

    @Column(name = "membre_id")
    private Long membreId;

    /**
     * Section dont cet utilisateur est responsable.
     * NULL = portée nationale (voit tout).
     * Renseigné pour les trésoriers/présidents régionaux et locaux.
     */
    @Column(name = "gestion_section_id")
    private Long gestionSectionId;

    @Column(nullable = false)
    @Builder.Default
    private boolean actif = true;

    @Column(name = "must_change_password", nullable = false)
    @Builder.Default
    private boolean mustChangePassword = false;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    private void prePersist() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    private void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
