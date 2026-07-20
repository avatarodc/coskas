package com.diotali.coskas.users.services;

import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.users.dtos.LoginRequest;
import com.diotali.coskas.users.dtos.LoginResponse;
import com.diotali.coskas.users.entities.User;
import com.diotali.coskas.users.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final SessionService sessionService;


    @Transactional
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByTelephoneAndDeletedAtIsNull(request.getTelephone())
                .orElseThrow(() -> new CoskasException(ExceptionCode.USER_NOT_FOUND));

        if (!user.isActif()) {
            throw new CoskasException(ExceptionCode.USER_NOT_ACTIVE);
        }
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new CoskasException(ExceptionCode.USER_PASSWORD_INCORRECT);
        }

        String accessToken  = jwtService.generateToken(user);
        String refreshToken = jwtService.generateRefreshToken();

        sessionService.ouvrirSession(user.getId(), refreshToken);

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .role(user.getRole().name())
                .telephone(user.getTelephone())
                .email(user.getEmail())
                .userId(user.getId())
                .membreId(user.getMembreId())
                .sectionId(user.getGestionSectionId())
                .mustChangePassword(user.isMustChangePassword())
                .build();
    }

    @Transactional
    public String refresh(String refreshToken) {
        Long userId = sessionService.validerSession(refreshToken);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CoskasException(ExceptionCode.USER_NOT_FOUND));

        if (!user.isActif() || user.getDeletedAt() != null) {
            throw new CoskasException(ExceptionCode.USER_NOT_ACTIVE);
        }

        return jwtService.generateToken(user);
    }

    @Transactional
    public void logout(String refreshToken) {
        sessionService.fermerSession(refreshToken);
    }

    /**
     * Après un changement de mot de passe : révoque toutes les anciennes sessions
     * et ouvre une nouvelle session propre pour l'appareil courant.
     * Retourne access + refresh token pour que le frontend reste connecté.
     */
    @Transactional
    public LoginResponse renouvelerSession(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CoskasException(ExceptionCode.USER_NOT_FOUND));

        String accessToken  = jwtService.generateToken(user);
        String refreshToken = jwtService.generateRefreshToken();
        sessionService.ouvrirSession(userId, refreshToken);

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .build();
    }
}
