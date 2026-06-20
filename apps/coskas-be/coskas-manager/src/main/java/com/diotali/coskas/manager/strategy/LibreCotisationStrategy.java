package com.diotali.coskas.manager.strategy;

import com.diotali.coskas.core.enums.TypeCotisation;
import com.diotali.coskas.core.strategy.CotisationCalculStrategy;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class LibreCotisationStrategy implements CotisationCalculStrategy {

    @Override
    public BigDecimal calculerMontant(BigDecimal montantDefaut, BigDecimal montantAjuste) {
        // Le membre choisit son montant lors du paiement
        // montantDefaut peut servir de plancher minimum
        return montantDefaut != null ? montantDefaut : BigDecimal.ZERO;
    }

    @Override
    public void validerAjustement(BigDecimal montantDefaut, BigDecimal montantAjuste, String motif) {
        // Ajustement autorisé sans motif obligatoire
    }

    @Override
    public void validerPaiement(BigDecimal montantDu, BigDecimal montantPaye) {
        // Le membre peut payer ce qu'il veut (au minimum le plancher si défini)
        if (montantDu != null && montantDu.compareTo(BigDecimal.ZERO) > 0
                && montantPaye.compareTo(montantDu) < 0) {
            throw new com.diotali.coskas.core.exceptions.CoskasException(
                    "Le montant payé est inférieur au plancher minimum de " + montantDu + " FCFA.");
        }
    }

    @Override
    public boolean supportsType(TypeCotisation type) {
        return TypeCotisation.LIBRE == type;
    }
}
