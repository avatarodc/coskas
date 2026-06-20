package com.diotali.coskas.payment.gateway;

import com.diotali.coskas.core.enums.ModePaiement;
import com.diotali.coskas.core.enums.StatutPaiement;
import com.diotali.coskas.payment.dtos.PaymentInitResponse;
import com.diotali.coskas.payment.dtos.PaymentRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Gateway Orange Money via PayDunya.
 * Même API PayDunya que Wave — seul le canal de paiement final diffère côté checkout.
 * Le membre sélectionne Orange Money sur la page PayDunya.
 */
@Component
@Slf4j
@RequiredArgsConstructor
public class PayDunyaOrangeMoneyGateway implements PaymentGateway {

    @Value("${paydunya.mode:test}")
    private String mode;

    private final PayDunyaWaveGateway payDunyaWaveGateway;

    @Override
    public PaymentInitResponse initiate(PaymentRequest request) {
        // PayDunya propose tous les modes de paiement (Wave, OM, carte) sur le même checkout
        PaymentInitResponse response = payDunyaWaveGateway.initiate(request);
        return PaymentInitResponse.builder()
                .referenceExterne(response.getReferenceExterne())
                .checkoutUrl(response.getCheckoutUrl())
                .statut(StatutPaiement.EN_COURS)
                .message("Lien de paiement Orange Money généré.")
                .build();
    }

    @Override
    public StatutPaiement checkStatus(String referenceExterne) {
        return payDunyaWaveGateway.checkStatus(referenceExterne);
    }

    @Override
    public void handleWebhook(String payload, String signature) {
        payDunyaWaveGateway.handleWebhook(payload, signature);
    }

    @Override
    public boolean supportsMode(ModePaiement mode) {
        return ModePaiement.ORANGE_MONEY == mode;
    }
}
