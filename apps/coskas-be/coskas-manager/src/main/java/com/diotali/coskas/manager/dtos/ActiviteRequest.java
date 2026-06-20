package com.diotali.coskas.manager.dtos;

import com.diotali.coskas.core.enums.CibleActivite;
import com.diotali.coskas.core.enums.TypeCotisation;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ActiviteRequest {

    @NotBlank(message = "Le nom est obligatoire")
    private String nom;

    private String description;

    private LocalDate dateEvenement;

    @NotNull(message = "Le type d'activité est obligatoire")
    private Long typeActiviteId;

    @NotNull(message = "Le montant par défaut est obligatoire")
    @DecimalMin(value = "0.00", message = "Le montant doit être positif ou nul")
    private BigDecimal montantDefaut;

    @NotNull(message = "Le type de cotisation est obligatoire")
    private TypeCotisation typeCotisation;

    private CibleActivite cible = CibleActivite.TOUS;

    private Long cibleId;
}
