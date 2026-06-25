package com.diotali.coskas.manager.dtos;

import com.diotali.coskas.core.enums.CategorieDepense;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class DepenseRequest {

    @NotBlank(message = "Le libellé est obligatoire")
    @Size(max = 200, message = "Le libellé ne peut dépasser 200 caractères")
    private String libelle;

    @NotNull(message = "La catégorie est obligatoire")
    private CategorieDepense categorie;

    @NotNull(message = "Le montant est obligatoire")
    @DecimalMin(value = "0.01", message = "Le montant doit être positif")
    @DecimalMax(value = "999999999.99", message = "Montant trop élevé")
    private BigDecimal montant;

    @NotNull(message = "La date de dépense est obligatoire")
    private LocalDate dateDepense;

    @Size(max = 150, message = "Le champ payé par ne peut dépasser 150 caractères")
    private String payePar;

    private String referenceJustificatif;

    private boolean rembourse = false;

    @Size(max = 1000, message = "Les notes ne peuvent dépasser 1000 caractères")
    private String notes;
}
