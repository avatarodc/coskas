package com.diotali.coskas.core.strategy;

import com.diotali.coskas.core.enums.TypeCotisation;

import java.math.BigDecimal;

public interface CotisationCalculStrategy {

    BigDecimal calculerMontant(BigDecimal montantDefaut, BigDecimal montantAjuste);

    void validerAjustement(BigDecimal montantDefaut, BigDecimal montantAjuste, String motif);

    void validerPaiement(BigDecimal montantDu, BigDecimal montantPaye);

    boolean supportsType(TypeCotisation type);
}
