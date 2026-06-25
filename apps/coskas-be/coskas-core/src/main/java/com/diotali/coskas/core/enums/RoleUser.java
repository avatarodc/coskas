package com.diotali.coskas.core.enums;

public enum RoleUser {
    ADMIN,           // Administrateur national — portée totale
    ADMIN_REGIONAL,  // Administrateur régional — portée région + sections filles
    ADMIN_SECTION,   // Administrateur de section locale — portée section uniquement
    TRESORIER,
    SUPERVISEUR,
    COLLECTEUR,
    MEMBRE
}
