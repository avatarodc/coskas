package com.diotali.coskas.payment.gateway;

import com.diotali.coskas.core.enums.ModePaiement;
import com.diotali.coskas.core.enums.StatutPaiement;
import com.diotali.coskas.core.utils.Generator;
import com.diotali.coskas.payment.dtos.PaymentInitResponse;
import com.diotali.coskas.payment.dtos.PaymentRequest;
import org.springframework.stereotype.Component;

@Component
public class BankTransferGateway implements PaymentGateway {

    @Override
    public PaymentInitResponse initiate(PaymentRequest request) {
        // Virement : génère une référence à communiquer à la banque.
        // Le statut reste EN_ATTENTE_CONFIRMATION jusqu'à validation manuelle.
        String ref = Generator.referencePaiement();
        return PaymentInitResponse.builder()
                .referenceExterne(ref)
                .statut(StatutPaiement.EN_ATTENTE_CONFIRMATION)
                .message("Effectuez un virement avec la référence : " + ref)
                .build();
    }

    @Override
    public StatutPaiement checkStatus(String referenceExterne) {
        return StatutPaiement.EN_ATTENTE_CONFIRMATION;
    }

    @Override
    public void handleWebhook(String payload, String signature) {
        // Pas de webhook automatique — confirmation manuelle par admin
    }

    @Override
    public boolean supportsMode(ModePaiement mode) {
        return ModePaiement.VIREMENT_BANCAIRE == mode;
    }
}
