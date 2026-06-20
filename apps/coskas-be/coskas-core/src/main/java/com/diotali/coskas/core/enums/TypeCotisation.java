package com.diotali.coskas.core.enums;

public enum TypeCotisation {
    FIXE,      // Montant exact identique pour tous — aucune modification autorisée
    VARIABLE,  // Montant par défaut + ajustement individuel possible (motif obligatoire)
    LIBRE      // Le membre décide du montant (plancher optionnel)
}
