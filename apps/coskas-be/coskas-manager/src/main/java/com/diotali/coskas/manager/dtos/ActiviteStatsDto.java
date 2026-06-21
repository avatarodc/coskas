package com.diotali.coskas.manager.dtos;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class ActiviteStatsDto {
    private Long activiteId;
    private String nomActivite;
    private String typeCotisation;
    private BigDecimal montantDefaut;
    private long totalCotisations;
    private long cotisationsPayees;
    private long cotisationsEnAttente;
    private long cotisationsEnRetard;
    private long cotisationsDispensees;
    private BigDecimal montantCollecte;
    private BigDecimal totalDepenses;
    private BigDecimal solde;
    private double tauxRecouvrement;
}
