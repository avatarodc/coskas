package com.diotali.coskas.manager.responses;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class ActiviteDto {
    private Long id;
    private String nom;
    private String description;
    private LocalDate dateEvenement;
    private String typeCotisation;
    private String cible;
    private Long cibleId;
    private BigDecimal montantDefaut;
    private String statut;
    private LocalDateTime createdAt;

    private Long typeActiviteId;
    private String typeActiviteCode;
    private String typeActiviteLibelle;
    /** NULL = créée par un utilisateur national. Sinon = ID section du créateur. */
    private Long createdBySectionId;
}
