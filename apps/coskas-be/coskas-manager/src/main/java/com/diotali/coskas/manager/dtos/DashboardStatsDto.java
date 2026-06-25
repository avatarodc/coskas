package com.diotali.coskas.manager.dtos;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class DashboardStatsDto {
    private int annee;
    private long totalMembresActifs;
    private long totalActivites;
    private long totalCotisationsEnAttente;
    private long totalCotisationsPartielles;
    private long totalCotisationsPayees;
    private long totalCotisationsEnRetard;
    private long totalCotisationsDispensees;
    private BigDecimal montantTotalDu;
    private BigDecimal montantTotalCollecte;
    private BigDecimal montantTotalDepenses;
    /** Solde global = cotisations collectées - dépenses */
    private BigDecimal soldeGlobal;
    private double tauxRecouvrement;
}
