package com.diotali.coskas.manager.entities;

import com.diotali.coskas.core.enums.CibleActivite;
import com.diotali.coskas.core.enums.StatutActivite;
import com.diotali.coskas.core.enums.TypeCotisation;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "activites", indexes = {
        @Index(name = "idx_activite_statut", columnList = "statut"),
        @Index(name = "idx_activite_date", columnList = "date_evenement")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Activite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nom;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "date_evenement")
    private LocalDate dateEvenement;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "type_activite_id", nullable = false)
    private TypeActivite typeActivite;

    @Column(name = "montant_defaut", precision = 15, scale = 2)
    private BigDecimal montantDefaut;

    @Enumerated(EnumType.STRING)
    @Column(name = "type_cotisation", nullable = false)
    private TypeCotisation typeCotisation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private CibleActivite cible = CibleActivite.TOUS;

    @Column(name = "cible_id")
    private Long cibleId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutActivite statut = StatutActivite.PLANIFIEE;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @Column(name = "created_by")
    private Long createdBy;

    /** ID de la section du créateur. NULL = créé par un utilisateur national. */
    @Column(name = "created_by_section_id")
    private Long createdBySectionId;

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
