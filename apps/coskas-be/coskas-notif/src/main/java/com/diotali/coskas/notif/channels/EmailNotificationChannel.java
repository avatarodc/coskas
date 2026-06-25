package com.diotali.coskas.notif.channels;

import com.diotali.coskas.core.enums.CanalNotification;
import com.diotali.coskas.notif.dtos.NotificationRequest;
import com.diotali.coskas.notif.dtos.NotificationResult;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class EmailNotificationChannel implements NotificationChannel {

    private static final String FOURNISSEUR = "smtp";

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    @Override
    public NotificationResult send(NotificationRequest request) {
        if (request.getEmail() == null || request.getEmail().isBlank()) {
            log.warn("[EMAIL] Aucune adresse pour le membre {}", request.getMembreId());
            return NotificationResult.echec(FOURNISSEUR, "Adresse email manquante");
        }
        if (fromEmail == null || fromEmail.isBlank()) {
            log.info("[EMAIL SIMULÉ] ➜ {} | {}", request.getEmail(), request.getMessage());
            return NotificationResult.simule(FOURNISSEUR);
        }
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(request.getEmail());
            message.setSubject("COSKAS — Notification cotisation");
            message.setText(construireCorps(request));
            mailSender.send(message);
            log.info("[EMAIL] Envoyé à {}", request.getEmail());
            return NotificationResult.ok(FOURNISSEUR, null);
        } catch (Exception e) {
            log.error("[EMAIL] Erreur envoi à {} : {}", request.getEmail(), e.getMessage());
            return NotificationResult.echec(FOURNISSEUR, e.getMessage());
        }
    }

    @Override
    public boolean supports(CanalNotification canal) {
        return CanalNotification.EMAIL == canal;
    }

    private String construireCorps(NotificationRequest request) {
        return "Bonjour " + (request.getNomMembre() != null ? request.getNomMembre() : "") + ",\n\n"
                + request.getMessage()
                + "\n\n---\nComité d'Organisation au Service du Khalife Ababacar SY (COSKAS)\n"
                + "Ce message est généré automatiquement, merci de ne pas y répondre.";
    }
}
