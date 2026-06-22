package com.diotali.coskas.core.utils;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;
import java.util.regex.Pattern;

public final class Generator {

    private Generator() {}

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String PASSWORD_PATTERN =
            "^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#&*]).{8,20}$";

    public static String generatePassword() {
        String upper   = "ABCDEFGHIJKLMNPQRSTUVWXYZ";
        String lower   = "abcdefghijklmnpqrstuvwxyz";
        String digits  = "123456789";
        String special = "!@#&*";
        String all     = upper + lower + digits + special;
        StringBuilder sb = new StringBuilder();
        sb.append(upper.charAt(RANDOM.nextInt(upper.length())));
        sb.append(lower.charAt(RANDOM.nextInt(lower.length())));
        sb.append(digits.charAt(RANDOM.nextInt(digits.length())));
        sb.append(special.charAt(RANDOM.nextInt(special.length())));
        for (int i = 4; i < 10; i++) sb.append(all.charAt(RANDOM.nextInt(all.length())));
        return sb.toString();
    }

    public static boolean validPassword(String password) {
        return Pattern.compile(PASSWORD_PATTERN).matcher(password).matches();
    }

    public static String referenceUnique(String prefix) {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        String uuid = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return prefix + "-" + timestamp + "-" + uuid;
    }

    public static String referenceQuittance() {
        return referenceUnique("QTT");
    }

    public static String referencePaiement() {
        return referenceUnique("PAY");
    }
}
