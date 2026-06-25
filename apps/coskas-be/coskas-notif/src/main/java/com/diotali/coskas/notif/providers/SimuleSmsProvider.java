package com.diotali.coskas.notif.providers;

import com.diotali.coskas.notif.dtos.NotificationResult;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

/**
 * Fournisseur simulé — actif par défaut (matchIfMissing = true).
 * Aucun SMS réel n'est envoyé : le message est simplement loggé.
 * Idéal pour le développement et les tests sans quota ou clé API.
 *
 * Activation : coskas.sms.provider=simule  (ou propriété absente)
 */
@Component
@ConditionalOnProperty(name = "coskas.sms.provider", havingValue = "simule", matchIfMissing = true)
@Slf4j
public class SimuleSmsProvider implements SmsProvider {

    private static final String NOM = "simule";

    @Override
    public String getNom() { return NOM; }

    @Override
    public NotificationResult envoyer(String telephone, String message) {
        log.info("[SMS SIMULÉ] ➜ {} | {}", telephone, message);
        return NotificationResult.simule(NOM);
    }
}
