package com.diotali.coskas.users.configs;

import com.nimbusds.jose.JOSEException;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.KeyUse;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

import java.text.ParseException;

@Configuration
@Slf4j
public class JwtConfig {

    @Value("${security.jwt.rsa.jwk:#{null}}")
    private String rsaJwkJson;

    @Bean
    public RSAKey rsaKey() {
        if (rsaJwkJson != null && !rsaJwkJson.isBlank()) {
            try {
                RSAKey parsed = RSAKey.parse(rsaJwkJson);
                // Enrichir la clé avec les métadonnées requises par NimbusJwtEncoder si absentes
                if (parsed.getKeyUse() == null || parsed.getAlgorithm() == null) {
                    log.info("Clé RSA chargée sans use/alg — enrichissement automatique.");
                    parsed = new RSAKey.Builder(parsed.toRSAPublicKey())
                            .privateKey(parsed.toRSAPrivateKey())
                            .keyID(parsed.getKeyID() != null ? parsed.getKeyID() : "coskas-rsa")
                            .keyUse(KeyUse.SIGNATURE)
                            .algorithm(JWSAlgorithm.RS256)
                            .build();
                }
                return parsed;
            } catch (ParseException | JOSEException e) {
                log.error("RSA_JWK invalide ou inutilisable : {} — génération d'une nouvelle clé", e.getMessage());
            }
        }
        try {
            RSAKey key = new RSAKeyGenerator(2048)
                    .keyID("coskas-rsa")
                    .keyUse(KeyUse.SIGNATURE)
                    .algorithm(JWSAlgorithm.RS256)
                    .generate();
            log.warn("===================================================================");
            log.warn("NOUVELLE CLÉ RSA GÉNÉRÉE — ajoutez dans les variables d'environnement :");
            log.warn("RSA_JWK={}", key.toJSONString());
            log.warn("===================================================================");
            return key;
        } catch (JOSEException e) {
            throw new IllegalStateException("Impossible de générer la paire de clés RSA", e);
        }
    }

    @Bean
    public JwtDecoder jwtDecoder(RSAKey rsaKey) throws JOSEException {
        return NimbusJwtDecoder.withPublicKey(rsaKey.toRSAPublicKey()).build();
    }

    @Bean
    public JwtEncoder jwtEncoder(RSAKey rsaKey) {
        return new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(rsaKey)));
    }
}
