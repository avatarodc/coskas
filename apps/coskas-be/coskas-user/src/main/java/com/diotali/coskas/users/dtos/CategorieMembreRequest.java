package com.diotali.coskas.users.dtos;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CategorieMembreRequest {

    @NotBlank(message = "Le code est obligatoire")
    private String code;

    @NotBlank(message = "Le libellé est obligatoire")
    private String libelle;

    private String description;

    private Integer ordreAffichage = 0;
}
