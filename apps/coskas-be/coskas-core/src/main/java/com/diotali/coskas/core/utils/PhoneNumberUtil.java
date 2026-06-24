package com.diotali.coskas.core.utils;

import com.diotali.coskas.core.exceptions.CoskasException;

import java.util.regex.Pattern;

public class PhoneNumberUtil {

    // Sénégal (+221) : mobile 7X XXX XX XX (9 chiffres) | fixe 33 XXX XX XX
    // Gambie  (+220) : 7 chiffres commençant par 2, 3, 6, 7 ou 9
    private static final Pattern PHONE_PATTERN = Pattern.compile(
            "^(?:\\+?(221|220))?(?:7\\d{8}|3[30]\\d{7}|[23679]\\d{6})$"
    );

    private PhoneNumberUtil() {}

    /**
     * Valide et normalise au format local sans indicatif (ex: 770000000).
     * Lève CoskasException(400) si le format est invalide.
     */
    public static String validateAndNormalize(String phone) {
        if (phone == null || phone.isBlank()) {
            throw new CoskasException(400, "BAD_REQUEST", "Le numéro de téléphone est obligatoire.");
        }
        String cleaned = sanitize(phone);
        if (!PHONE_PATTERN.matcher(cleaned).matches()) {
            throw new CoskasException(400, "BAD_REQUEST",
                    "Format de numéro invalide : " + phone + ". Exemple attendu : 77 000 00 00");
        }
        return toLocalFormat(cleaned);
    }

    /** Retourne le numéro au format local sans indicatif (ex: 770000000). */
    public static String toLocalFormat(String phone) {
        String cleaned = sanitize(phone);
        if (cleaned.startsWith("+221")) return cleaned.substring(4);
        if (cleaned.startsWith("221"))  return cleaned.substring(3);
        if (cleaned.startsWith("+220")) return cleaned.substring(4);
        if (cleaned.startsWith("220"))  return cleaned.substring(3);
        return cleaned;
    }

    /** Retourne le numéro au format international (ex: +221770000000). */
    public static String toInternationalFormat(String phone) {
        String local = toLocalFormat(sanitize(phone));
        String prefix = local.length() == 7 ? "+220" : "+221";
        return prefix + local;
    }

    /** Vérifie uniquement si le numéro est valide sans lever d'exception. */
    public static boolean isValid(String phone) {
        if (phone == null || phone.isBlank()) return false;
        return PHONE_PATTERN.matcher(sanitize(phone)).matches();
    }

    private static String sanitize(String phone) {
        return phone.replaceAll("[\\s\\-().]+", "");
    }
}
