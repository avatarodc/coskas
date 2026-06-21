package com.diotali.coskas.manager.responses;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SectionDto {
    private Long id;
    private String code;
    private String nom;
    private String region;
    private String type;
    private boolean actif;
    private Long parentId;
    private String parentCode;
    private String parentNom;
}
