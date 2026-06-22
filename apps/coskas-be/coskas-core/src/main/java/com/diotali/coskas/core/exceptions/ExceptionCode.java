package com.diotali.coskas.core.exceptions;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ExceptionCode {
    SUCCESS(HttpStatus.OK.value(), HttpStatus.OK.name(), "Succès."),
    USER_NOT_FOUND(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(), "Utilisateur non trouvé."),
    USER_NOT_ACTIVE(HttpStatus.FORBIDDEN.value(), HttpStatus.FORBIDDEN.name(), "Utilisateur non activé."),
    USER_PASSWORD_INCORRECT(HttpStatus.FORBIDDEN.value(), HttpStatus.FORBIDDEN.name(), "Mot de passe incorrect."),
    MEMBRE_NOT_FOUND(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(), "Membre non trouvé."),
    MEMBRE_ALREADY_EXISTS(HttpStatus.CONFLICT.value(), HttpStatus.CONFLICT.name(), "Un membre avec ce numéro de téléphone existe déjà."),
    SECTION_NOT_FOUND(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(), "Section non trouvée."),
    CATEGORIE_NOT_FOUND(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(), "Catégorie non trouvée."),
    TYPE_ACTIVITE_NOT_FOUND(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(), "Type d'activité non trouvé."),
    ACTIVITE_NOT_FOUND(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(), "Activité non trouvée."),
    ACTIVITE_CLOTUREE(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Cette activité est clôturée. Aucune modification possible."),
    COTISATION_NOT_FOUND(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(), "Cotisation non trouvée."),
    COTISATION_FIXE_AJUSTEMENT_INTERDIT(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Cette cotisation est de type FIXE. Le montant ne peut pas être modifié."),
    COTISATION_FIXE_MONTANT_INCORRECT(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Montant invalide. Cette cotisation est de type FIXE : le paiement doit correspondre exactement au montant dû."),
    COTISATION_DEJA_PAYEE(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Cette cotisation est déjà payée."),
    MOTIF_REQUIS(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Un motif est obligatoire pour cette opération."),
    PAIEMENT_NOT_FOUND(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(), "Paiement non trouvé."),
    PAIEMENT_MONTANT_SUPERIEUR(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Le montant payé dépasse le montant restant dû."),
    WEBHOOK_SIGNATURE_INVALIDE(HttpStatus.FORBIDDEN.value(), HttpStatus.FORBIDDEN.name(), "Signature webhook invalide."),
    WEBHOOK_DEJA_TRAITE(HttpStatus.OK.value(), HttpStatus.OK.name(), "Événement déjà traité."),
    DEPENSE_NOT_FOUND(HttpStatus.NOT_FOUND.value(), HttpStatus.NOT_FOUND.name(), "Dépense non trouvée."),
    IMPORT_ERREUR(HttpStatus.BAD_REQUEST.value(), HttpStatus.BAD_REQUEST.name(), "Erreurs lors de l'import."),
    TOKEN_INVALID(HttpStatus.UNAUTHORIZED.value(), HttpStatus.UNAUTHORIZED.name(), "Token invalide ou expiré."),
    TOKEN_EXPIRED(HttpStatus.UNAUTHORIZED.value(), HttpStatus.UNAUTHORIZED.name(), "Session expirée. Veuillez vous reconnecter."),
    FORBIDDEN(HttpStatus.FORBIDDEN.value(), HttpStatus.FORBIDDEN.name(), "Accès refusé.");

    private final int code;
    private final String status;
    private final String message;

    ExceptionCode(int code, String status, String message) {
        this.code = code;
        this.status = status;
        this.message = message;
    }
}
