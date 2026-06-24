package com.diotali.coskas.controllers;

import com.diotali.coskas.core.commons.ListResponseObject;
import com.diotali.coskas.core.commons.ResponseObject;
import com.diotali.coskas.manager.builders.CoskasBuilder;
import com.diotali.coskas.manager.dtos.AjustementCotisationRequest;
import com.diotali.coskas.manager.dtos.DispenseCotisationRequest;
import com.diotali.coskas.manager.responses.CotisationDto;
import com.diotali.coskas.manager.services.CotisationService;
import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.users.services.ScopeService;
import com.diotali.coskas.users.utils.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cotisations")
@RequiredArgsConstructor
@Tag(name = "Cotisations")
public class CotisationController {

    private static final Logger log = LoggerFactory.getLogger(CotisationController.class);

    private final CotisationService cotisationService;
    private final ScopeService scopeService;

    @GetMapping("/membre/{membreId}")
    @Operation(summary = "Cotisations d'un membre (MEMBRE : uniquement ses propres cotisations)")
    public ResponseEntity<ListResponseObject<CotisationDto>> byMembre(
            @PathVariable Long membreId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        String role = SecurityUtils.getRole();
        // Un MEMBRE ne peut consulter que ses propres cotisations
        if ("MEMBRE".equals(role)) {
            Long propre = SecurityUtils.getMembreId();
            if (propre == null || !propre.equals(membreId)) {
                throw new CoskasException(ExceptionCode.FORBIDDEN);
            }
        }
        var scope = scopeService.resoudreSectionsAccessibles(SecurityUtils.getGestionSectionId());
        Page<CotisationDto> result = cotisationService.findByMembre(membreId, PageRequest.of(page, size), scope)
                .map(CoskasBuilder::buildCotisationDto);
        return ResponseEntity.ok(ListResponseObject.ok(result.getContent(), result.getTotalPages(), result.getTotalElements()));
    }

    @GetMapping("/activite/{activiteId}")
    @Operation(summary = "Cotisations d'une activité (filtrées au scope du user connecté)")
    public ResponseEntity<ListResponseObject<CotisationDto>> byActivite(
            @PathVariable Long activiteId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Long userId     = SecurityUtils.getUserId();
        String role     = SecurityUtils.getRole();
        Long sectionId  = SecurityUtils.getGestionSectionId();
        var scope       = scopeService.resoudreSectionsAccessibles(sectionId);
        log.info("[SCOPE-DEBUG] byActivite({}) — userId={} role={} sectionId={} => scope={}",
                activiteId, userId, role, sectionId, scope);
        Page<CotisationDto> result = cotisationService.findByActivite(activiteId, PageRequest.of(page, size), scope)
                .map(CoskasBuilder::buildCotisationDto);
        return ResponseEntity.ok(ListResponseObject.ok(result.getContent(), result.getTotalPages(), result.getTotalElements()));
    }

    @PatchMapping("/{id}/ajuster")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Ajuster le montant d'une cotisation (VARIABLE uniquement)")
    public ResponseEntity<ResponseObject<CotisationDto>> ajuster(
            @PathVariable Long id,
            @Valid @RequestBody AjustementCotisationRequest request) {
        return ResponseEntity.ok(ResponseObject.ok("Montant ajusté.",
                CoskasBuilder.buildCotisationDto(cotisationService.ajusterMontant(id, request))));
    }

    @PatchMapping("/{id}/dispenser")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Dispenser un membre de la cotisation (motif obligatoire)")
    public ResponseEntity<ResponseObject<CotisationDto>> dispenser(
            @PathVariable Long id,
            @Valid @RequestBody DispenseCotisationRequest request) {
        return ResponseEntity.ok(ResponseObject.ok("Membre dispensé.",
                CoskasBuilder.buildCotisationDto(cotisationService.dispenser(id, request))));
    }
}
