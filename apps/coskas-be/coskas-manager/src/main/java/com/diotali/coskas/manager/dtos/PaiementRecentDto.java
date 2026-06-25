package com.diotali.coskas.manager.dtos;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class PaiementRecentDto {
    private Long      id;
    private String    reference;
    private String    membreNom;
    private String    membrePrenom;
    private String    membreTelephone;
    private String    activiteNom;
    private BigDecimal montantPaye;
    private String    mode;
    private LocalDateTime datePaiement;
}
