package com.diotali.coskas.users.services;

import com.diotali.coskas.users.entities.User;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class JwtService {

    private final JwtEncoder jwtEncoder;

    /** Access token : 30 minutes — court pour limiter la fenêtre de compromission. */
    public String generateToken(User user) {
        Instant now = Instant.now();
        JwtClaimsSet.Builder builder = JwtClaimsSet.builder()
                .issuer("coskas")
                .issuedAt(now)
                .expiresAt(now.plus(30, ChronoUnit.MINUTES))
                .subject(user.getTelephone())
                .claim("roles", List.of(user.getRole().name()))
                .claim("userId", user.getId());
        if (user.getMembreId() != null)         builder.claim("membreId", user.getMembreId());
        if (user.getGestionSectionId() != null) builder.claim("sectionId", user.getGestionSectionId());
        if (user.isMustChangePassword())        builder.claim("mustChangePassword", true);
        JwtClaimsSet claims = builder.build();
        JwsHeader header = JwsHeader.with(SignatureAlgorithm.RS256).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    /** Refresh token : UUID opaque, durée gérée en base (7 jours). */
    public String generateRefreshToken() {
        return UUID.randomUUID().toString();
    }
}
