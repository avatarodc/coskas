package com.diotali.coskas.users.services;

import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class SmsService {

    /**
     * Envoie les identifiants de connexion par SMS.
     * TODO: remplacer le log par l'intégration Africa's Talking / Twilio WhatsApp.
     */
    @Async
    public void sendCredentials(String telephone, String password) {
        String message = String.format(
                "Bienvenue sur COSKAS ! Vos identifiants : Téléphone : %s | Mot de passe : %s " +
                "Connectez-vous sur coskas.sn et changez votre mot de passe dès votre première connexion.",
                telephone, password);
        log.info("[SMS COSKAS] → {} : {}", telephone, message);
        // Intégration Africa's Talking :
        // africastalkingService.sms().send(message, Collections.singletonList(telephone));
    }
}
