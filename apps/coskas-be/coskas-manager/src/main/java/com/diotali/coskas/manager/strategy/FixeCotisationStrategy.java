package com.diotali.coskas.manager.strategy;

import com.diotali.coskas.core.enums.TypeCotisation;
import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.core.strategy.CotisationCalculStrategy;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class FixeCotisationStrategy implements CotisationCalculStrategy {

    @Override
    public BigDecimal calculerMontant(BigDecimal montantDefaut, BigDecimal montantAjuste) {
        return montantDefaut;
    }

    @Override
    public void validerAjustement(BigDecimal montantDefaut, BigDecimal montantAjuste, String motif) {
        // Aucun ajustement autorisé pour une cotisation FIXE
        throw new CoskasException(ExceptionCode.COTISATION_FIXE_AJUSTEMENT_INTERDIT);
    }

    @Override
    public void validerPaiement(BigDecimal montantDu, BigDecimal montantPaye) {
        // Le paiement doit correspondre EXACTEMENT au montant dû
        if (montantPaye.compareTo(montantDu) != 0) {
            throw new CoskasException(ExceptionCode.COTISATION_FIXE_MONTANT_INCORRECT);
        }
    }

    @Override
    public boolean supportsType(TypeCotisation type) {
        return TypeCotisation.FIXE == type;
    }
}
