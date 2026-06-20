package com.diotali.coskas.manager.dtos;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
public class MauvaisPayeurDto {
    private Long membreId;
    private String nomComplet;
    private String telephone;
    private String section;
    private Long cotisationId;
    private String nomActivite;
    private BigDecimal montantDu;
    private BigDecimal montantPaye;
    private BigDecimal montantRestant;
    private LocalDate dateEcheance;
    private long joursRetard;
}
