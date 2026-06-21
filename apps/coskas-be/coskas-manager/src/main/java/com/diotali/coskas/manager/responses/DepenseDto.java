package com.diotali.coskas.manager.responses;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Builder
public class DepenseDto {
    private Long id;
    private String libelle;
    private String categorie;
    private BigDecimal montant;
    private LocalDate dateDepense;
    private String payePar;
    private String referenceJustificatif;
    private String justificatifNomOriginal;
    private String justificatifChemin;
    private String justificatifTypeMime;
    private boolean rembourse;
    private String notes;
    private Long saisiPar;
    private LocalDateTime createdAt;

    private Long activiteId;
    private String activiteNom;
}
