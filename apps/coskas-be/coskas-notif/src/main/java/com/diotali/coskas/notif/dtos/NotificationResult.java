package com.diotali.coskas.notif.dtos;

import com.diotali.coskas.core.enums.StatutNotification;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class NotificationResult {
    boolean succes;
    StatutNotification statut;
    String fournisseur;         // "simule", "africas-talking", "orange", etc.
    String referenceExterne;    // ID de transaction retourné par le fournisseur
    String erreur;              // Message d'erreur (null si succès)

    public static NotificationResult simule(String fournisseur) {
        return NotificationResult.builder()
                .succes(true).statut(StatutNotification.SIMULE)
                .fournisseur(fournisseur).build();
    }

    public static NotificationResult ok(String fournisseur, String referenceExterne) {
        return NotificationResult.builder()
                .succes(true).statut(StatutNotification.ENVOYE)
                .fournisseur(fournisseur).referenceExterne(referenceExterne).build();
    }

    public static NotificationResult echec(String fournisseur, String erreur) {
        return NotificationResult.builder()
                .succes(false).statut(StatutNotification.ECHEC)
                .fournisseur(fournisseur).erreur(erreur).build();
    }
}
