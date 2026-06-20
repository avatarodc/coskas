package com.diotali.coskas.payment.gateway;

import com.diotali.coskas.core.enums.ModePaiement;
import com.diotali.coskas.core.enums.StatutPaiement;
import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.payment.dtos.PaymentInitResponse;
import com.diotali.coskas.payment.dtos.PaymentRequest;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.Map;

@Component
@Slf4j
@RequiredArgsConstructor
public class PayDunyaWaveGateway implements PaymentGateway {

    @Value("${paydunya.master-key:}")
    private String masterKey;

    @Value("${paydunya.private-key:}")
    private String privateKey;

    @Value("${paydunya.token:}")
    private String token;

    @Value("${paydunya.mode:test}")
    private String mode;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    private String getBaseUrl() {
        return "test".equals(mode)
                ? "https://app.paydunya.com/sandbox-api/v1"
                : "https://app.paydunya.com/api/v1";
    }

    @Override
    public PaymentInitResponse initiate(PaymentRequest request) {
        try {
            HttpHeaders headers = buildHeaders();
            Map<String, Object> body = Map.of(
                    "invoice", Map.of(
                            "total_amount", request.getMontant(),
                            "description", request.getDescription()
                    ),
                    "store", Map.of("name", "COSKAS"),
                    "actions", Map.of(
                            "cancel_url", request.getReturnUrl(),
                            "return_url", request.getReturnUrl(),
                            "callback_url", request.getCallbackUrl()
                    ),
                    "customer", Map.of(
                            "phone", request.getTelephoneMembre(),
                            "name", request.getNomMembre()
                    )
            );

            ResponseEntity<String> response = restTemplate.postForEntity(
                    getBaseUrl() + "/checkout-invoice/create",
                    new HttpEntity<>(body, headers),
                    String.class
            );

            JsonNode json = objectMapper.readTree(response.getBody());
            return PaymentInitResponse.builder()
                    .referenceExterne(json.path("token").asText())
                    .checkoutUrl(json.path("response_text").asText())
                    .statut(StatutPaiement.EN_COURS)
                    .message("Lien de paiement Wave généré.")
                    .build();

        } catch (Exception e) {
            log.error("Erreur initiation paiement Wave via PayDunya", e);
            throw new CoskasException("Impossible d'initier le paiement Wave. Réessayez.");
        }
    }

    @Override
    public StatutPaiement checkStatus(String referenceExterne) {
        try {
            HttpHeaders headers = buildHeaders();
            ResponseEntity<String> response = restTemplate.exchange(
                    getBaseUrl() + "/checkout-invoice/confirm/" + referenceExterne,
                    HttpMethod.GET, new HttpEntity<>(headers), String.class
            );
            JsonNode json = objectMapper.readTree(response.getBody());
            String status = json.path("status").asText();
            return "completed".equalsIgnoreCase(status) ? StatutPaiement.SUCCES : StatutPaiement.EN_COURS;
        } catch (Exception e) {
            log.error("Erreur vérification statut Wave", e);
            return StatutPaiement.EN_COURS;
        }
    }

    @Override
    public void handleWebhook(String payload, String signature) {
        // Vérifier la signature HMAC-SHA256 du webhook PayDunya
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(masterKey.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] computed = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            String computedHex = HexFormat.of().formatHex(computed);
            if (!MessageDigest.isEqual(computedHex.getBytes(), signature.getBytes())) {
                throw new CoskasException(ExceptionCode.WEBHOOK_SIGNATURE_INVALIDE);
            }
        } catch (CoskasException e) {
            throw e;
        } catch (Exception e) {
            throw new CoskasException(ExceptionCode.WEBHOOK_SIGNATURE_INVALIDE);
        }
    }

    @Override
    public boolean supportsMode(ModePaiement mode) {
        return ModePaiement.WAVE == mode;
    }

    private HttpHeaders buildHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("PAYDUNYA-MASTER-KEY", masterKey);
        headers.set("PAYDUNYA-PRIVATE-KEY", privateKey);
        headers.set("PAYDUNYA-TOKEN", token);
        return headers;
    }
}
