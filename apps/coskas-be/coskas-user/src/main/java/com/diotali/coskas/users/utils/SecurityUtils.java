package com.diotali.coskas.users.utils;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;

/**
 * Utilitaire pour lire les claims JWT du contexte de sécurité courant.
 */
public final class SecurityUtils {

    private static final Logger log = LoggerFactory.getLogger(SecurityUtils.class);

    private SecurityUtils() {}

    public static Jwt getJwt() {
        return (Jwt) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    public static Long getUserId() {
        return getJwt().getClaim("userId");
    }

    /** Retourne le membreId du user connecté (null si pas lié à un membre). */
    public static Long getMembreId() {
        return getJwt().getClaim("membreId");
    }

    public static String getRole() {
        java.util.List<String> roles = getJwt().getClaim("roles");
        return (roles != null && !roles.isEmpty()) ? roles.get(0) : null;
    }

    /**
     * Retourne l'ID de la section de gestion du user connecté.
     * NULL = portée nationale (accès total).
     */
    public static Long getGestionSectionId() {
        Jwt jwt = getJwt();
        Object raw = jwt.getClaim("sectionId");
        Long sectionId = jwt.getClaim("sectionId");
        log.info("[SCOPE-DEBUG] JWT claims — subject={} sectionId_raw={} (type={}) sectionId_long={}",
                jwt.getSubject(),
                raw,
                raw != null ? raw.getClass().getSimpleName() : "null",
                sectionId);
        return sectionId;
    }

    /** Vrai si l'utilisateur a une portée nationale (voit tout). */
    public static boolean isNationalScope() {
        return getGestionSectionId() == null;
    }

    public static boolean isAdmin() {
        return "ADMIN".equals(getRole());
    }

    /** Vrai pour ADMIN_SECTION et ADMIN_REGIONAL (admins à portée restreinte). */
    public static boolean isAdminScopeRestrictif() {
        String r = getRole();
        return "ADMIN_SECTION".equals(r) || "ADMIN_REGIONAL".equals(r);
    }

    /** Vrai si le caller est un admin de n'importe quel niveau. */
    public static boolean isAdminAnyLevel() {
        String r = getRole();
        return "ADMIN".equals(r) || "ADMIN_REGIONAL".equals(r) || "ADMIN_SECTION".equals(r);
    }
}
