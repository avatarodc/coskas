package com.diotali.coskas.manager.responses;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class CotisationDto {
    private Long id;
    private BigDecimal montantDu;
    private BigDecimal montantPaye;
    private BigDecimal montantRestant;
    private BigDecimal montantAjuste;
    private String motifAjustement;
    private LocalDate dateEcheance;
    private String statut;
    private String dispenseMotif;
    private String typeCotisation;

    private Long membreId;
    private String membreNom;
    private String membrePrenom;
    private String membreTelephone;
    private String membreSectionNom;

    private Long activiteId;
    private String activiteNom;
}
