package com.diotali.coskas.core.events;

import java.math.BigDecimal;

public record PaiementSuccesEvent(String membreNom, BigDecimal montant, String activiteNom) {}
