package com.diotali.coskas.controllers;

import com.diotali.coskas.core.commons.ResponseObject;
import com.diotali.coskas.core.enums.RoleUser;
import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.manager.builders.CoskasBuilder;
import com.diotali.coskas.manager.repositories.MembreRepository;
import com.diotali.coskas.manager.responses.UserDto;
import com.diotali.coskas.users.dtos.ChangePasswordRequest;
import com.diotali.coskas.users.dtos.ChangeRoleRequest;
import com.diotali.coskas.users.dtos.CreateUserRequest;
import com.diotali.coskas.users.dtos.LoginResponse;
import com.diotali.coskas.users.entities.User;
import com.diotali.coskas.users.repositories.SectionRepository;
import com.diotali.coskas.users.services.AuthService;
import com.diotali.coskas.users.services.UserService;
import com.diotali.coskas.users.utils.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Utilisateurs")
public class UserController {

    private final UserService userService;
    private final AuthService authService;
    private final MembreRepository membreRepository;
    private final SectionRepository sectionRepository;

    /** Rôles qu'un SUPERVISEUR (président de section) peut attribuer. */
    private static final Set<RoleUser> ROLES_PRESIDENT = Set.of(
            RoleUser.TRESORIER, RoleUser.COLLECTEUR, RoleUser.MEMBRE
    );

    /** Rôles qu'un ADMIN_SECTION peut attribuer (tout sauf les rôles admin). */
    private static final Set<RoleUser> ROLES_ADMIN_SECTION = Set.of(
            RoleUser.TRESORIER, RoleUser.SUPERVISEUR, RoleUser.COLLECTEUR, RoleUser.MEMBRE
    );

    /** Rôles qu'un ADMIN_REGIONAL peut attribuer (pas les bureaux des sections). */
    private static final Set<RoleUser> ROLES_ADMIN_REGIONAL = Set.of(
            RoleUser.MEMBRE, RoleUser.COLLECTEUR
    );

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_REGIONAL', 'ADMIN_SECTION', 'SUPERVISEUR')")
    @Operation(summary = "Lister les utilisateurs paginés (scope appliqué pour SUPERVISEUR, ADMIN_SECTION, ADMIN_REGIONAL)")
    public ResponseEntity<ResponseObject<Page<UserDto>>> list(
            @RequestParam(defaultValue = "") String search,
            @RequestParam(required = false) String role,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        var pageable = PageRequest.of(page, size, Sort.by("id").descending());
        RoleUser filtreRole = (role != null && !role.isBlank() && !"TOUS".equals(role))
                ? RoleUser.valueOf(role) : null;
        Page<UserDto> data = userService.findAll(search, filtreRole, pageable)
                .map(this::enrichUserDto);
        return ResponseEntity.ok(ResponseObject.ok(data));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_REGIONAL', 'ADMIN_SECTION', 'SUPERVISEUR')")
    @Operation(summary = "Créer un utilisateur (scope et rôles limités selon le caller)")
    public ResponseEntity<ResponseObject<UserDto>> create(@Valid @RequestBody CreateUserRequest request) {
        validerScopeCreation(request.getRole(), request.getMembreId(), request.getGestionSectionId());
        return ResponseEntity.ok(ResponseObject.ok("Utilisateur créé.",
                CoskasBuilder.buildUserDto(userService.create(request))));
    }

    @PatchMapping("/{id}/role")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_REGIONAL', 'ADMIN_SECTION', 'SUPERVISEUR')")
    @Operation(summary = "Changer le rôle d'un utilisateur existant")
    public ResponseEntity<ResponseObject<UserDto>> changerRole(
            @PathVariable Long id,
            @Valid @RequestBody ChangeRoleRequest request) {
        String callerRole = SecurityUtils.getRole();
        Long callerSectionId = SecurityUtils.getGestionSectionId();

        if ("SUPERVISEUR".equals(callerRole)) {
            if (callerSectionId == null) throw new CoskasException(ExceptionCode.FORBIDDEN);
            if (!ROLES_PRESIDENT.contains(request.getRole())) {
                throw new CoskasException("Un président ne peut attribuer que les rôles TRESORIER, COLLECTEUR ou MEMBRE.");
            }
        }

        if ("ADMIN_SECTION".equals(callerRole)) {
            if (callerSectionId == null) throw new CoskasException(ExceptionCode.FORBIDDEN);
            if (!ROLES_ADMIN_SECTION.contains(request.getRole())) {
                throw new CoskasException("Un admin de section ne peut pas attribuer de rôle ADMIN.");
            }
        }

        if ("ADMIN_REGIONAL".equals(callerRole)) {
            if (callerSectionId == null) throw new CoskasException(ExceptionCode.FORBIDDEN);
            if (!ROLES_ADMIN_REGIONAL.contains(request.getRole())) {
                throw new CoskasException("Un admin régional ne peut attribuer que les rôles MEMBRE ou COLLECTEUR.");
            }
            // L'admin régional ne peut agir que sur des utilisateurs MEMBRE/COLLECTEUR (pas les bureaux)
            User target = userService.findById(id);
            if (!ROLES_ADMIN_REGIONAL.contains(target.getRole())) {
                throw new CoskasException(ExceptionCode.FORBIDDEN);
            }
        }

        Long newSectionId = request.getGestionSectionId();
        // Empêcher tout caller scopé de définir une section hors de son périmètre
        if (callerSectionId != null && newSectionId != null
                && !newSectionId.equals(callerSectionId)) {
            throw new CoskasException(ExceptionCode.FORBIDDEN);
        }
        if (newSectionId == null && !"ADMIN".equals(callerRole)) {
            newSectionId = callerSectionId; // forcer la section du caller
        }

        User updated = userService.changerRole(id, request.getRole(), newSectionId);
        return ResponseEntity.ok(ResponseObject.ok("Rôle mis à jour.", enrichUserDto(updated)));
    }

    @PatchMapping("/{id}/toggle")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_REGIONAL', 'ADMIN_SECTION', 'SUPERVISEUR')")
    @Operation(summary = "Activer / désactiver un utilisateur (scope appliqué)")
    public ResponseEntity<ResponseObject<UserDto>> toggle(@PathVariable Long id) {
        String callerRole = SecurityUtils.getRole();
        Long callerSectionId = SecurityUtils.getGestionSectionId();
        if (!"ADMIN".equals(callerRole)) {
            if (callerSectionId == null) throw new CoskasException(ExceptionCode.FORBIDDEN);
            User target = userService.findById(id);
            // ADMIN_REGIONAL ne peut agir que sur des MEMBRE/COLLECTEUR (pas les bureaux)
            if ("ADMIN_REGIONAL".equals(callerRole) && !ROLES_ADMIN_REGIONAL.contains(target.getRole())) {
                throw new CoskasException(ExceptionCode.FORBIDDEN);
            }
            if (!callerSectionId.equals(target.getGestionSectionId())) {
                throw new CoskasException(ExceptionCode.FORBIDDEN);
            }
        }
        var result = userService.toggleActif(id);
        String msg = result.isActif() ? "Utilisateur activé." : "Utilisateur désactivé.";
        return ResponseEntity.ok(ResponseObject.ok(msg, enrichUserDto(result)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Supprimer un utilisateur")
    public ResponseEntity<ResponseObject<Void>> delete(@PathVariable Long id) {
        userService.softDelete(id);
        return ResponseEntity.ok(ResponseObject.ok("Utilisateur supprimé.", null));
    }

    @PatchMapping("/me/password")
    @Operation(summary = "Changer son propre mot de passe")
    public ResponseEntity<ResponseObject<Map<String, String>>> changerMotDePasse(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ChangePasswordRequest request) {
        Long userId = jwt.getClaim("userId");
        userService.changerMotDePasse(userId, request);
        LoginResponse tokens = authService.renouvelerSession(userId);
        return ResponseEntity.ok(ResponseObject.ok("Mot de passe modifié.",
                Map.of("token", tokens.accessToken(), "refreshToken", tokens.refreshToken())));
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private void validerScopeCreation(RoleUser role, Long membreId, Long gestionSectionId) {
        String callerRole = SecurityUtils.getRole();
        Long callerSectionId = SecurityUtils.getGestionSectionId();

        if ("ADMIN".equals(callerRole)) return; // pas de restriction

        if (callerSectionId == null) throw new CoskasException(ExceptionCode.FORBIDDEN);

        if ("SUPERVISEUR".equals(callerRole)) {
            if (!ROLES_PRESIDENT.contains(role)) {
                throw new CoskasException("Un président de section ne peut créer que des comptes TRESORIER, COLLECTEUR ou MEMBRE.");
            }
            if (membreId == null) throw new CoskasException("Le dossier membre est obligatoire.");
            if (!membreRepository.existsByIdAndSection_IdAndDeletedAtIsNull(membreId, callerSectionId)) {
                throw new CoskasException("Ce membre n'appartient pas à votre section.");
            }
        }

        if ("ADMIN_SECTION".equals(callerRole)) {
            if (!ROLES_ADMIN_SECTION.contains(role)) {
                throw new CoskasException("Un admin de section ne peut pas créer de compte ADMIN.");
            }
            if (membreId == null) throw new CoskasException("Le dossier membre est obligatoire.");
        }

        if ("ADMIN_REGIONAL".equals(callerRole)) {
            if (!ROLES_ADMIN_REGIONAL.contains(role)) {
                throw new CoskasException("Un admin régional ne peut créer que des comptes MEMBRE ou COLLECTEUR.");
            }
            if (membreId == null) throw new CoskasException("Le dossier membre est obligatoire.");
        }
    }

    private UserDto enrichUserDto(User u) {
        String membreNom = null;
        if (u.getMembreId() != null) {
            membreNom = membreRepository.findById(u.getMembreId())
                    .map(m -> m.getPrenom() + " " + m.getNom())
                    .orElse(null);
        }
        String sectionNom = null;
        if (u.getGestionSectionId() != null) {
            sectionNom = sectionRepository.findById(u.getGestionSectionId())
                    .map(com.diotali.coskas.users.entities.Section::getNom)
                    .orElse(null);
        }
        return UserDto.builder()
                .id(u.getId())
                .email(u.getEmail())
                .role(u.getRole() != null ? u.getRole().name() : null)
                .actif(u.isActif())
                .membreId(u.getMembreId())
                .membreNom(membreNom)
                .gestionSectionId(u.getGestionSectionId())
                .gestionSectionNom(sectionNom)
                .createdAt(u.getCreatedAt())
                .build();
    }
}
