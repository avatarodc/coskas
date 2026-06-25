package com.diotali.coskas.notif.providers;

import com.diotali.coskas.notif.dtos.NotificationResult;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.*;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

/**
 * Fournisseur Africa's Talking.
 *
 * Activation : coskas.sms.provider=africas-talking
 * Clé API     : africastalking.api-key=<votre-clé>
 */
@Component
@ConditionalOnProperty(name = "coskas.sms.provider", havingValue = "africas-talking")
@Slf4j
public class AfricasTalkingSmsProvider implements SmsProvider {

    private static final String NOM = "africas-talking";

    @Value("${africastalking.username:sandbox}")
    private String username;

    @Value("${africastalking.api-key:}")
    private String apiKey;

    @Value("${africastalking.sender-id:COSKAS}")
    private String senderId;

    @Value("${africastalking.sandbox:true}")
    private boolean sandbox;

    private final RestTemplate rest = new RestTemplate();

    @Override
    public String getNom() { return NOM; }

    @Override
    public NotificationResult envoyer(String telephone, String message) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("apiKey", apiKey);
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
            headers.set("Accept", "application/json");

            MultiValueMap<String, String> body = new LinkedMultiValueMap<>();
            body.add("username", username);
            body.add("to", telephone);
            body.add("message", message);
            if (senderId != null && !senderId.isBlank()) {
                body.add("from", senderId);
            }

            ResponseEntity<String> resp = rest.postForEntity(
                    apiUrl(), new HttpEntity<>(body, headers), String.class);

            log.info("SMS AT envoyé à {} | status={}", telephone, resp.getStatusCode());
            return NotificationResult.ok(NOM, resp.getBody());
        } catch (Exception e) {
            log.error("Erreur AT SMS à {} : {}", telephone, e.getMessage());
            return NotificationResult.echec(NOM, e.getMessage());
        }
    }

    private String apiUrl() {
        return sandbox
                ? "https://api.sandbox.africastalking.com/version1/messaging"
                : "https://api.africastalking.com/version1/messaging";
    }
}
