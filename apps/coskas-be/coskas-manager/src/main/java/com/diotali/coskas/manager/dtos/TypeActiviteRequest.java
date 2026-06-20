package com.diotali.coskas.manager.dtos;

import com.diotali.coskas.core.enums.TypeCotisation;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class TypeActiviteRequest {

    @NotBlank(message = "Le code est obligatoire")
    private String code;

    @NotBlank(message = "Le libellé est obligatoire")
    private String libelle;

    private String description;

    @NotNull(message = "Le type de cotisation par défaut est obligatoire")
    private TypeCotisation typeCotisationDefaut;

    @DecimalMin(value = "0.00", message = "Le montant doit être positif ou nul")
    private BigDecimal montantDefaut;
}
