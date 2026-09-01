package com.diotali.coskas.users.services;

import com.diotali.coskas.core.enums.RoleUser;
import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.diotali.coskas.core.utils.Generator;
import com.diotali.coskas.core.utils.PhoneNumberUtil;
import com.diotali.coskas.users.dtos.ChangePasswordRequest;
import com.diotali.coskas.users.dtos.CreateUserRequest;
import com.diotali.coskas.users.entities.User;
import com.diotali.coskas.users.repositories.UserRepository;
import com.diotali.coskas.users.utils.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final SmsService smsService;
    private final SessionService sessionService;
    private final ScopeService scopeService;

    public Page<User> findAll(String search, RoleUser filtreRole, Pageable pageable) {
        String callerRole = SecurityUtils.getRole();
        Long callerSectionId = SecurityUtils.getGestionSectionId();

        String roleStr = filtreRole != null ? filtreRole.name() : null;

        if ("ADMIN_SECTION".equals(callerRole)) {
            // Voit tous les utilisateurs de sa section (y compris le bureau — pour les élections)
            Set<Long> sectionIds = scopeService.resoudreSectionsAccessibles(callerSectionId);
            if (sectionIds == null || sectionIds.isEmpty()) return org.springframework.data.domain.Page.empty(pageable);
            return userRepository.findAllFilteredByScopes(sectionIds, roleStr,
                    search == null ? "" : search, pageable);
        }

        if ("ADMIN_REGIONAL".equals(callerRole)) {
            // Voit uniquement les MEMBRE dans les sections de sa région (pas les bureaux)
            Set<Long> sectionIds = scopeService.resoudreSectionsAccessibles(callerSectionId);
            if (sectionIds == null || sectionIds.isEmpty()) return org.springframework.data.domain.Page.empty(pageable);
            return userRepository.findAllFilteredByScopes(sectionIds, RoleUser.MEMBRE.name(),
                    search == null ? "" : search, pageable);
        }

        Long sectionId = "SUPERVISEUR".equals(callerRole) ? callerSectionId : null;
        return userRepository.findAllFiltered(sectionId, roleStr, search == null ? "" : search, pageable);
    }

    public User findById(Long id) {
        return userRepository.findById(id)
                .filter(u -> u.getDeletedAt() == null)
                .orElseThrow(() -> new CoskasException(ExceptionCode.USER_NOT_FOUND));
    }

    private static final Set<RoleUser> ROLES_NECESSITANT_MEMBRE = Set.of(
            RoleUser.TRESORIER, RoleUser.SUPERVISEUR, RoleUser.COLLECTEUR, RoleUser.MEMBRE
    );

    @Transactional
    public User create(CreateUserRequest request) {
        request.setTelephone(PhoneNumberUtil.validateAndNormalize(request.getTelephone()));

        if (userRepository.existsByTelephone(request.getTelephone())) {
            throw new CoskasException("Un compte avec ce numéro de téléphone existe déjà.");
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()
                && userRepository.existsByEmail(request.getEmail())) {
            throw new CoskasException("Un compte avec cet email existe déjà.");
        }
        if (ROLES_NECESSITANT_MEMBRE.contains(request.getRole()) && request.getMembreId() == null) {
            throw new CoskasException(
                    "Le rôle " + request.getRole().name() + " nécessite un lien vers un dossier membre (membreId).");
        }
        if (request.getRole() == RoleUser.COLLECTEUR && request.getGestionSectionId() == null) {
            throw new CoskasException("Un collecteur doit avoir une section de gestion assignée.");
        }

        String generatedPassword = Generator.generatePassword();
        User user = User.builder()
                .telephone(request.getTelephone())
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(generatedPassword))
                .role(request.getRole())
                .membreId(request.getMembreId())
                .gestionSectionId(request.getGestionSectionId())
                .mustChangePassword(true)
                .actif(true)
                .build();
        User saved = userRepository.save(user);

        String tel = saved.getTelephone();
        String em  = saved.getEmail();
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                smsService.sendCredentials(tel, generatedPassword);
                if (em != null && !em.isBlank()) emailService.sendCredentials(em, generatedPassword);
            }
        });

        return saved;
    }

    /**
     * Crée automatiquement un compte MEMBRE lors de la création d'un membre.
     * Le gestionSectionId est renseigné avec la section du membre pour permettre
     * le filtrage par ADMIN_SECTION et ADMIN_REGIONAL.
     * Idempotent : ne fait rien si un compte existe déjà pour ce numéro.
     */
    @Transactional
    public void createForMembre(String telephone, String email, Long membreId, Long sectionId) {
        if (!PhoneNumberUtil.isValid(telephone)) return;
        final String tel = PhoneNumberUtil.toLocalFormat(telephone);
        if (userRepository.existsByTelephone(tel)) return;

        String generatedPassword = Generator.generatePassword();
        User user = User.builder()
                .telephone(tel)
                .email(email)
                .passwordHash(passwordEncoder.encode(generatedPassword))
                .role(RoleUser.MEMBRE)
                .membreId(membreId)
                .gestionSectionId(sectionId)
                .mustChangePassword(true)
                .actif(true)
                .build();
        userRepository.save(user);

        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                smsService.sendCredentials(tel, generatedPassword);
                if (email != null && !email.isBlank()) emailService.sendCredentials(email, generatedPassword);
            }
        });
    }

    /**
     * Change le rôle d'un utilisateur existant.
     * Le gestionSectionId est mis à null pour ADMIN/TRESORIER national, conservé sinon.
     */
    @Transactional
    public User changerRole(Long id, RoleUser nouveauRole, Long gestionSectionId) {
        User user = findById(id);
        user.setRole(nouveauRole);
        user.setGestionSectionId(gestionSectionId);
        return userRepository.save(user);
    }

    @Transactional
    public void changerMotDePasse(Long userId, ChangePasswordRequest request) {
        User user = findById(userId);
        if (!passwordEncoder.matches(request.getAncienMotDePasse(), user.getPasswordHash())) {
            throw new CoskasException(ExceptionCode.USER_PASSWORD_INCORRECT);
        }
        user.setPasswordHash(passwordEncoder.encode(request.getNouveauMotDePasse()));
        user.setMustChangePassword(false);
        userRepository.save(user);
        sessionService.fermerToutesLesSessions(userId);
    }

    @Transactional
    public User toggleActif(Long id) {
        User user = findById(id);
        user.setActif(!user.isActif());
        if (!user.isActif()) {
            sessionService.fermerToutesLesSessions(id);
        }
        return userRepository.save(user);
    }

    @Transactional
    public void softDelete(Long id) {
        User user = findById(id);
        sessionService.fermerToutesLesSessions(id);
        user.setDeletedAt(LocalDateTime.now());
        userRepository.save(user);
    }
}
