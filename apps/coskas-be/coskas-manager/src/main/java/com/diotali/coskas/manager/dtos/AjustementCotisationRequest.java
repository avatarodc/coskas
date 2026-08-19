package com.diotali.coskas.manager.dtos;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;

public record AjustementCotisationRequest(

        @DecimalMin(value = "0.01", message = "Le montant ajusté doit être positif")
        BigDecimal montantAjuste,

        @NotBlank(message = "Le motif est obligatoire pour un ajustement")
        String motif
) {
}
