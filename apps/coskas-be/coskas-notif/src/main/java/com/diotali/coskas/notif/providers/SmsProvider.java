package com.diotali.coskas.notif.providers;

import com.diotali.coskas.notif.dtos.NotificationResult;

/**
 * Contrat pour tout fournisseur d'envoi de SMS.
 *
 * Pour ajouter un nouveau fournisseur (Orange, Lambda, Twilio SMS…) :
 *  1. Créer une implémentation de cette interface
 *  2. Annoter avec @Component + @ConditionalOnProperty(name = "coskas.sms.provider", havingValue = "nom-du-fournisseur")
 *  3. Changer coskas.sms.provider dans application.properties
 *  → Aucun autre fichier à modifier.
 */
public interface SmsProvider {

    /** Identifiant court utilisé dans les logs et en base ("simule", "africas-talking", "orange"…). */
    String getNom();

    NotificationResult envoyer(String telephone, String message);
}
