package com.diotali.coskas.notif.channels;

import com.diotali.coskas.core.enums.CanalNotification;
import com.diotali.coskas.notif.dtos.NotificationRequest;
import com.diotali.coskas.notif.dtos.NotificationResult;
import com.diotali.coskas.notif.providers.SmsProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

/**
 * Canal SMS — délègue l'envoi au SmsProvider actif (configurable via coskas.sms.provider).
 * Ce canal ne connaît pas le fournisseur : changer de fournisseur ne touche pas ici.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class SmsChannel implements NotificationChannel {

    private final SmsProvider smsProvider;

    @Override
    public NotificationResult send(NotificationRequest request) {
        String telephone = normaliserNumero(request.getTelephone());
        try {
            return smsProvider.envoyer(telephone, request.getMessage());
        } catch (Exception e) {
            log.error("Erreur canal SMS pour {} : {}", telephone, e.getMessage());
            return NotificationResult.echec(smsProvider.getNom(), e.getMessage());
        }
    }

    @Override
    public boolean supports(CanalNotification canal) {
        return CanalNotification.SMS == canal;
    }

    private String normaliserNumero(String tel) {
        if (tel == null || tel.isBlank()) return tel;
        if (tel.startsWith("+")) return tel;
        if (tel.startsWith("00")) return "+" + tel.substring(2);
        return "+221" + tel;  // Préfixe Sénégal par défaut
    }
}
