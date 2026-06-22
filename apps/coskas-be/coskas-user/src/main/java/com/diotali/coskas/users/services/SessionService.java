package com.diotali.coskas.users.services;

import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.users.entities.UserToken;
import com.diotali.coskas.users.repositories.UserTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Point d'entrée unique pour toute gestion de session.
 *
 * OCP : UserService et AuthService ne connaissent que ce service.
 * Si demain on ajoute des API keys, des tokens push mobile ou des sessions WebSocket,
 * on étend SessionService uniquement — UserService et AuthService restent fermés.
 */
@Service
@RequiredArgsConstructor
public class SessionService {

    private final UserTokenRepository userTokenRepository;

    /** Crée et persiste une nouvelle session (refresh token) pour un utilisateur. */
    @Transactional
    public void ouvrirSession(Long userId, String refreshToken) {
        userTokenRepository.save(UserToken.builder()
                .userId(userId)
                .token(refreshToken)
                .expiresAt(LocalDateTime.now().plusDays(7))
                .revoked(false)
                .build());
    }

    /**
     * Valide un refresh token et retourne l'userId associé.
     * Lève TOKEN_INVALID ou TOKEN_EXPIRED si le token est invalide.
     */
    @Transactional(readOnly = true)
    public Long validerSession(String refreshToken) {
        UserToken userToken = userTokenRepository.findByToken(refreshToken)
                .orElseThrow(() -> new CoskasException(ExceptionCode.TOKEN_INVALID));

        if (userToken.isRevoked()) {
            throw new CoskasException(ExceptionCode.TOKEN_INVALID);
        }
        if (userToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new CoskasException(ExceptionCode.TOKEN_EXPIRED);
        }

        return userToken.getUserId();
    }

    /** Révoque une session précise (logout d'un seul appareil). */
    @Transactional
    public void fermerSession(String refreshToken) {
        userTokenRepository.findByToken(refreshToken).ifPresent(t -> {
            t.setRevoked(true);
            userTokenRepository.save(t);
        });
    }

    /**
     * Révoque toutes les sessions actives d'un utilisateur.
     * Utilisé lors d'une désactivation, suppression ou changement de mot de passe.
     */
    @Transactional
    public void fermerToutesLesSessions(Long userId) {
        userTokenRepository.revokeAllByUserId(userId);
    }

    /**
     * Supprime les tokens expirés et révoqués.
     * Appelé par le scheduler nocturne pour éviter que la table grossisse indéfiniment.
     */
    @Transactional
    public void nettoyerSessionsExpires() {
        userTokenRepository.deleteExpiredAndRevoked(java.time.LocalDateTime.now());
    }
}
