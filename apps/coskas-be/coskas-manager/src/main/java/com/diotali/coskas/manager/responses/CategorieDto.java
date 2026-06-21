package com.diotali.coskas.manager.responses;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CategorieDto {
    private Long id;
    private String code;
    private String libelle;
    private String description;
    private Integer ordreAffichage;
}
