package com.diotali.coskas.notif.channels;

import com.diotali.coskas.core.enums.CanalNotification;
import com.diotali.coskas.notif.dtos.NotificationRequest;
import com.diotali.coskas.notif.dtos.NotificationResult;
import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class WhatsAppChannel implements NotificationChannel {

    private static final String FOURNISSEUR = "twilio-whatsapp";

    @Value("${twilio.account-sid:}")
    private String accountSid;

    @Value("${twilio.auth-token:}")
    private String authToken;

    @Value("${twilio.whatsapp-from:whatsapp:+14155238886}")
    private String whatsappFrom;

    @PostConstruct
    public void init() {
        if (!accountSid.isBlank() && !authToken.isBlank()) {
            Twilio.init(accountSid, authToken);
        } else {
            log.warn("Twilio WhatsApp non configuré — envois simulés.");
        }
    }

    @Override
    public NotificationResult send(NotificationRequest request) {
        if (accountSid.isBlank()) {
            log.info("[WHATSAPP SIMULÉ] ➜ {} | {}", request.getTelephone(), request.getMessage());
            return NotificationResult.simule(FOURNISSEUR);
        }
        try {
            Message msg = Message.creator(
                    new PhoneNumber("whatsapp:+221" + request.getTelephone()),
                    new PhoneNumber(whatsappFrom),
                    request.getMessage()
            ).create();
            log.info("WhatsApp envoyé à {} | sid={}", request.getTelephone(), msg.getSid());
            return NotificationResult.ok(FOURNISSEUR, msg.getSid());
        } catch (Exception e) {
            log.error("Erreur WhatsApp à {} : {}", request.getTelephone(), e.getMessage());
            return NotificationResult.echec(FOURNISSEUR, e.getMessage());
        }
    }

    @Override
    public boolean supports(CanalNotification canal) {
        return CanalNotification.WHATSAPP == canal;
    }
}
