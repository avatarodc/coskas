package com.diotali.coskas.payment.gateway;

import com.diotali.coskas.core.enums.ModePaiement;
import com.diotali.coskas.core.enums.StatutPaiement;
import com.diotali.coskas.payment.dtos.PaymentInitResponse;
import com.diotali.coskas.payment.dtos.PaymentRequest;

public interface PaymentGateway {

    PaymentInitResponse initiate(PaymentRequest request);

    StatutPaiement checkStatus(String referenceExterne);

    void handleWebhook(String payload, String signature);

    boolean supportsMode(ModePaiement mode);
}
