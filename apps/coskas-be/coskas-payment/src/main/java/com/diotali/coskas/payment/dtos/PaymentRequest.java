package com.diotali.coskas.payment.dtos;

import com.diotali.coskas.core.enums.ModePaiement;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class PaymentRequest {
    private String referenceInterne;
    private BigDecimal montant;
    private String description;
    private String telephoneMembre;
    private String emailMembre;
    private String nomMembre;
    private ModePaiement mode;
    private String callbackUrl;
    private String returnUrl;
}
