package com.diotali.coskas.manager.entities;

import com.diotali.coskas.core.enums.CategorieDepense;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "depenses", indexes = {
        @Index(name = "idx_depense_activite", columnList = "activite_id"),
        @Index(name = "idx_depense_categorie", columnList = "categorie"),
        @Index(name = "idx_depense_date", columnList = "date_depense")
})
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Depense {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "activite_id", nullable = false)
    private Activite activite;

    @Column(nullable = false, length = 255)
    private String libelle;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private CategorieDepense categorie;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal montant;

    @Column(name = "date_depense", nullable = false)
    private LocalDate dateDepense;

    /** Qui a avancé la dépense (nom libre ou ID membre si connu) */
    @Column(name = "paye_par", length = 150)
    private String payePar;

    /** Référence reçu / bon de caisse (numéro manuel) */
    @Column(name = "reference_justificatif", length = 100)
    private String referenceJustificatif;

    /** Nom du fichier tel qu'uploadé par l'utilisateur */
    @Column(name = "justificatif_nom_original", length = 255)
    private String justificatifNomOriginal;

    /** Nom unique stocké sur le disque (UUID + extension) */
    @Column(name = "justificatif_chemin", length = 255)
    private String justificatifChemin;

    /** MIME type du fichier (image/jpeg, image/png, application/pdf) */
    @Column(name = "justificatif_type_mime", length = 100)
    private String justificatifTypeMime;

    /** Cette dépense a-t-elle été remboursée à la personne qui a avancé ? */
    @Column(nullable = false)
    @Builder.Default
    private boolean rembourse = false;

    @Column(columnDefinition = "TEXT")
    private String notes;

    /** ID de l'utilisateur qui a saisi la dépense */
    @Column(name = "saisi_par")
    private Long saisiPar;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
