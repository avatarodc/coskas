package com.diotali.coskas.users.services;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Async
    public void sendCredentials(String toEmail, String password) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom("no-reply@coskas.sn");
            helper.setTo(toEmail);
            helper.setSubject("Vos identifiants de connexion - COSKAS");
            helper.setText(buildCredentialsHtml(toEmail, password), true);
            mailSender.send(message);
            log.info("Email de credentials envoyé à {}", toEmail);
        } catch (MessagingException e) {
            log.error("Échec envoi email à {} : {}", toEmail, e.getMessage());
        }
    }

    private String buildCredentialsHtml(String email, String password) {
        return "<html><body style='font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: auto;'>" +
                "<div style='background: #1e3a5f; padding: 20px; border-radius: 8px 8px 0 0;'>" +
                "<h2 style='color: white; margin: 0;'>COSKAS — Gestion des Cotisations</h2>" +
                "</div>" +
                "<div style='background: #f9f9f9; padding: 24px; border: 1px solid #e0e0e0; border-radius: 0 0 8px 8px;'>" +
                "<p>Bonjour,</p>" +
                "<p>Votre compte COSKAS a été créé. Voici vos identifiants de connexion&nbsp;:</p>" +
                "<table style='border-collapse: collapse; margin: 16px 0; background: white; border: 1px solid #e0e0e0; border-radius: 4px;'>" +
                "<tr><td style='padding: 10px 16px; font-weight: bold; border-bottom: 1px solid #eee;'>Email</td>" +
                "<td style='padding: 10px 16px; border-bottom: 1px solid #eee;'>" + email + "</td></tr>" +
                "<tr><td style='padding: 10px 16px; font-weight: bold;'>Mot de passe temporaire</td>" +
                "<td style='padding: 10px 16px; font-family: monospace; font-size: 16px; letter-spacing: 2px;'>" + password + "</td></tr>" +
                "</table>" +
                "<p style='color: #c0392b; font-weight: bold; background: #fdf3f2; padding: 10px; border-radius: 4px; border-left: 4px solid #c0392b;'>" +
                "&#9888; Pour des raisons de sécurité, vous devrez changer votre mot de passe dès votre première connexion.</p>" +
                "<br/>" +
                "<p>Cordialement,<br/><strong>L'équipe COSKAS</strong></p>" +
                "</div>" +
                "</body></html>";
    }
}
