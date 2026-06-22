package com.diotali.coskas.manager.responses;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
public class PaiementDto {
    private Long id;
    private String reference;
    private BigDecimal montantPaye;
    private LocalDateTime datePaiement;
    private String mode;
    private String statut;
    private String referenceExterne;
    private String notes;

    private Long cotisationId;
    private Long membreId;
    private String membreNom;
    private String membrePrenom;
    private String activiteNom;

    private Long collecteurId;
    private String collecteurEmail;
    private String collecteurRole;
}
