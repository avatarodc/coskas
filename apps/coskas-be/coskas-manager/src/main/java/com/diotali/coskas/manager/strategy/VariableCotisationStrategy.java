package com.diotali.coskas.manager.strategy;

import com.diotali.coskas.core.enums.TypeCotisation;
import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.core.strategy.CotisationCalculStrategy;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class VariableCotisationStrategy implements CotisationCalculStrategy {

    @Override
    public BigDecimal calculerMontant(BigDecimal montantDefaut, BigDecimal montantAjuste) {
        return montantAjuste != null ? montantAjuste : montantDefaut;
    }

    @Override
    public void validerAjustement(BigDecimal montantDefaut, BigDecimal montantAjuste, String motif) {
        if (motif == null || motif.isBlank()) {
            throw new CoskasException(ExceptionCode.MOTIF_REQUIS);
        }
        if (montantAjuste != null && montantAjuste.compareTo(BigDecimal.ZERO) <= 0) {
            throw new CoskasException(ExceptionCode.PAIEMENT_MONTANT_SUPERIEUR);
        }
    }

    @Override
    public void validerPaiement(BigDecimal montantDu, BigDecimal montantPaye) {
        if (montantPaye.compareTo(montantDu) > 0) {
            throw new CoskasException(ExceptionCode.PAIEMENT_MONTANT_SUPERIEUR);
        }
    }

    @Override
    public boolean supportsType(TypeCotisation type) {
        return TypeCotisation.VARIABLE == type;
    }
}
