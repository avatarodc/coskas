package com.diotali.coskas.users.dtos;

import com.diotali.coskas.users.entities.Section;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SectionRequest {

    @NotBlank(message = "Le code est obligatoire")
    private String code;

    @NotBlank(message = "Le nom est obligatoire")
    private String nom;

    private String region;

    @NotNull(message = "Le type est obligatoire")
    private Section.TypeSection type;

    private Long parentId;
}
