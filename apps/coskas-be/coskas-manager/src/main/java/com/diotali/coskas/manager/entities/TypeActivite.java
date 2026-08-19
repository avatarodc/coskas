package com.diotali.coskas.manager.entities;

import com.diotali.coskas.core.enums.TypeCotisation;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "types_activite")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TypeActivite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 50)
    private String code;

    @Column(nullable = false)
    private String libelle;

    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "type_cotisation_defaut", nullable = false)
    @Builder.Default
    private TypeCotisation typeCotisationDefaut = TypeCotisation.VARIABLE;

    @Column(name = "montant_defaut", precision = 15, scale = 2)
    private BigDecimal montantDefaut;

    @Column(nullable = false)
    @Builder.Default
    private boolean actif = true;

    @Column(updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    private void prePersist() {
        createdAt = LocalDateTime.now();
    }
}
