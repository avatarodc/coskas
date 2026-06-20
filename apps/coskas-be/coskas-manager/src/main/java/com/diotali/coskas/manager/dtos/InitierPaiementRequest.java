package com.diotali.coskas.manager.dtos;

import com.diotali.coskas.core.enums.ModePaiement;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class InitierPaiementRequest {

    @NotNull(message = "L'identifiant de la cotisation est obligatoire")
    private Long cotisationId;

    @NotNull(message = "Le montant est obligatoire")
    @DecimalMin(value = "1", message = "Le montant doit être supérieur à 0")
    private BigDecimal montant;

    @NotNull(message = "Le mode de paiement est obligatoire")
    private ModePaiement mode;

    private String notes;
    private String returnUrl;
}
