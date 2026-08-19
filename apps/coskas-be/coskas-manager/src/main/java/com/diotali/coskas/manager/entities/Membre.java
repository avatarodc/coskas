package com.diotali.coskas.manager.entities;

import com.diotali.coskas.core.enums.StatutMembre;
import com.diotali.coskas.users.entities.CategorieMembre;
import com.diotali.coskas.users.entities.Section;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "membres", indexes = {
        @Index(name = "idx_membre_telephone", columnList = "telephone"),
        @Index(name = "idx_membre_section", columnList = "section_id"),
        @Index(name = "idx_membre_categorie", columnList = "categorie_id"),
        @Index(name = "idx_membre_statut", columnList = "statut")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Membre {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nom;

    @Column(nullable = false)
    private String prenom;

    @Column(unique = true, nullable = false, length = 20)
    private String telephone;

    private String email;

    private String adresse;

    @Column(name = "date_adhesion")
    private LocalDate dateAdhesion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "categorie_id")
    private CategorieMembre categorie;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "section_id", nullable = false)
    private Section section;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutMembre statut = StatutMembre.ACTIF;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @Column(name = "created_by")
    private Long createdBy;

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
