package com.diotali.coskas.manager.entities;

import com.diotali.coskas.core.enums.StatutCotisation;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "cotisations", indexes = {
        @Index(name = "idx_cotisation_membre", columnList = "membre_id"),
        @Index(name = "idx_cotisation_activite", columnList = "activite_id"),
        @Index(name = "idx_cotisation_statut_echeance", columnList = "statut, date_echeance"),
        @Index(name = "idx_cotisation_statut", columnList = "statut")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Cotisation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "membre_id", nullable = false)
    private Membre membre;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "activite_id", nullable = false)
    private Activite activite;

    @Column(name = "montant_du", nullable = false, precision = 15, scale = 2)
    private BigDecimal montantDu;

    @Column(name = "montant_paye", precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal montantPaye = BigDecimal.ZERO;

    @Column(name = "montant_ajuste", precision = 15, scale = 2)
    private BigDecimal montantAjuste;

    @Column(name = "motif_ajustement", columnDefinition = "TEXT")
    private String motifAjustement;

    @Column(name = "date_echeance")
    private LocalDate dateEcheance;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutCotisation statut = StatutCotisation.EN_ATTENTE;

    @Column(name = "dispense_motif", columnDefinition = "TEXT")
    private String dispenseMotif;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    private void prePersist() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (montantPaye == null) montantPaye = BigDecimal.ZERO;
    }

    @PreUpdate
    private void preUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public BigDecimal getMontantRestant() {
        return montantDu.subtract(montantPaye == null ? BigDecimal.ZERO : montantPaye);
    }
}
