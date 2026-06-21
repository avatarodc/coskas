package com.diotali.coskas.manager.responses;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class TypeActiviteDto {
    private Long id;
    private String code;
    private String libelle;
    private String typeCotisationDefaut;
    private BigDecimal montantDefaut;
    private boolean actif;
}
