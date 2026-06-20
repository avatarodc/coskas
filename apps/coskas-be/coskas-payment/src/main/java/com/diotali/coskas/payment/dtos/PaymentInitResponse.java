package com.diotali.coskas.payment.dtos;

import com.diotali.coskas.core.enums.StatutPaiement;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class PaymentInitResponse {
    private String referenceExterne;
    private String checkoutUrl;
    private StatutPaiement statut;
    private String message;
}
