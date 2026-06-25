package com.diotali.coskas.manager.dtos;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
public class ActiviteEnCoursDto {
    private Long    id;
    private String  nom;
    private LocalDate dateEvenement;
    private String  statut;
    private long    totalCotisations;
    private long    cotisationsPayees;
    private long    cotisationsEnRetard;
    private BigDecimal montantCollecte;
    private BigDecimal montantDu;
    private double  tauxRecouvrement;
}
