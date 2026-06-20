package com.diotali.coskas.manager.dtos;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class DispenseCotisationRequest {

    @NotBlank(message = "Le motif de dispense est obligatoire")
    private String motif;
}
