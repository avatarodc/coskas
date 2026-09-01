package com.diotali.coskas.payment.gateway;

import com.diotali.coskas.core.enums.ModePaiement;
import com.diotali.coskas.core.enums.StatutPaiement;
import com.diotali.coskas.core.utils.Generator;
import com.diotali.coskas.payment.dtos.PaymentInitResponse;
import com.diotali.coskas.payment.dtos.PaymentRequest;
import org.springframework.stereotype.Component;

@Component
public class CashGateway implements PaymentGateway {

    @Override
    public PaymentInitResponse initiate(PaymentRequest request) {
        // Cash : pas d'API externe. Le paiement est immédiatement confirmé.
        return PaymentInitResponse.builder()
                .referenceExterne(Generator.referencePaiement())
                .statut(StatutPaiement.SUCCES)
                .message("Paiement en espèces enregistré.")
                .build();
    }

    @Override
    public StatutPaiement checkStatus(String referenceExterne) {
        return StatutPaiement.SUCCES;
    }

    @Override
    public void handleWebhook(String payload, String signature) {
        // Aucun webhook pour les paiements cash
    }

    @Override
    public boolean supportsMode(ModePaiement mode) {
        return ModePaiement.CASH == mode;
    }
}
