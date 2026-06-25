package com.diotali.coskas.core.enums;

public enum StatutNotification {
    SIMULE,   // Fournisseur simulé (dev/test) — log uniquement, pas de vrai envoi
    ENVOYE,   // Envoyé avec succès via un fournisseur réel
    ECHEC     // Échec d'envoi (erreur réseau, quota, numéro invalide…)
}
