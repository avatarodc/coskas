package com.diotali.coskas.manager.dtos;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.Map;

@Data
@Builder
public class DepenseSummaryDto {
    private Long activiteId;
    private String nomActivite;
    private BigDecimal totalDepenses;
    private BigDecimal totalCotisationsCollectees;
    /** Solde = cotisations collectées - dépenses */
    private BigDecimal solde;
    /** Répartition par catégorie */
    private Map<String, BigDecimal> parCategorie;
}
