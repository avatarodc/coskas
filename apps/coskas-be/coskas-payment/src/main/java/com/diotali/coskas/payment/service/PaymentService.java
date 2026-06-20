package com.diotali.coskas.payment.service;

import com.diotali.coskas.core.enums.ModePaiement;
import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.payment.dtos.PaymentInitResponse;
import com.diotali.coskas.payment.dtos.PaymentRequest;
import com.diotali.coskas.payment.gateway.PaymentGateway;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final List<PaymentGateway> gateways;

    public PaymentGateway getGateway(ModePaiement mode) {
        return gateways.stream()
                .filter(g -> g.supportsMode(mode))
                .findFirst()
                .orElseThrow(() -> new CoskasException("Aucun gateway disponible pour le mode : " + mode));
    }

    public PaymentInitResponse initier(PaymentRequest request) {
        return getGateway(request.getMode()).initiate(request);
    }
}
