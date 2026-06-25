package com.diotali.coskas.controllers;

import com.diotali.coskas.core.commons.ListResponseObject;
import com.diotali.coskas.core.commons.ResponseObject;
import com.diotali.coskas.core.enums.CibleActivite;
import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.manager.builders.CoskasBuilder;
import com.diotali.coskas.manager.dtos.ActiviteRequest;
import com.diotali.coskas.manager.dtos.GenererCotisationsRequest;
import com.diotali.coskas.manager.entities.Activite;
import com.diotali.coskas.manager.responses.ActiviteDto;
import com.diotali.coskas.manager.services.ActiviteService;
import com.diotali.coskas.manager.services.CotisationService;
import com.diotali.coskas.users.services.ScopeService;
import com.diotali.coskas.users.utils.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/activites")
@RequiredArgsConstructor
@Tag(name = "Activités")
public class ActiviteController {

    private final ActiviteService activiteService;
    private final CotisationService cotisationService;
    private final ScopeService scopeService;

    @GetMapping
    @Operation(summary = "Lister les activités")
    public ResponseEntity<ListResponseObject<ActiviteDto>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        var scope = scopeService.resoudreSectionsAccessibles(SecurityUtils.getGestionSectionId());
        Page<ActiviteDto> result = activiteService.findAll(pageable, scope).map(CoskasBuilder::buildActiviteDto);
        return ResponseEntity.ok(ListResponseObject.ok(result.getContent(), result.getTotalPages(), result.getTotalElements()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Détail d'une activité")
    public ResponseEntity<ResponseObject<ActiviteDto>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ResponseObject.ok(CoskasBuilder.buildActiviteDto(activiteService.findById(id))));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER', 'SUPERVISEUR')")
    @Operation(summary = "Créer une activité")
    public ResponseEntity<ResponseObject<ActiviteDto>> create(@Valid @RequestBody ActiviteRequest request) {
        Long sectionId = SecurityUtils.getGestionSectionId();
        if (sectionId != null && request.getCible() == CibleActivite.TOUS) {
            throw new CoskasException("Un utilisateur restreint à une section ne peut pas cibler tous les membres.");
        }
        return ResponseEntity.ok(ResponseObject.ok("Activité créée.",
                CoskasBuilder.buildActiviteDto(activiteService.create(request, sectionId))));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER', 'SUPERVISEUR')")
    @Operation(summary = "Modifier une activité planifiée")
    public ResponseEntity<ResponseObject<ActiviteDto>> update(
            @PathVariable Long id,
            @Valid @RequestBody ActiviteRequest request) {
        Activite activite = activiteService.findById(id);
        verifierDroitGestion(activite, SecurityUtils.getGestionSectionId(), "modifier");
        return ResponseEntity.ok(ResponseObject.ok("Activité mise à jour.",
                CoskasBuilder.buildActiviteDto(activiteService.update(id, request))));
    }

    @PostMapping("/{id}/generer-cotisations")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER', 'SUPERVISEUR')")
    @Operation(summary = "Générer les cotisations pour tous les membres ciblés")
    public ResponseEntity<ResponseObject<Integer>> genererCotisations(
            @PathVariable Long id,
            @Valid @RequestBody GenererCotisationsRequest request) {
        Activite activite = activiteService.findById(id);
        Long userSectionId = SecurityUtils.getGestionSectionId();
        verifierDroitGestion(activite, userSectionId, "générer les cotisations de");
        var userScope = scopeService.resoudreSectionsAccessibles(userSectionId);

        // Scope de génération :
        //   SECTION → hiérarchie complète de la section cible (cibleId + toutes ses sous-sections)
        //   TOUS    → scope de l'utilisateur (null = national = tous les membres)
        var generationScope = (activite.getCible() == CibleActivite.SECTION)
                ? scopeService.resoudreSectionsAccessibles(activite.getCibleId())
                : userScope;

        int nb = cotisationService.genererCotisations(activite, request.getDateEcheance(), generationScope).size();
        // Ouvrir automatiquement l'activité après génération des cotisations
        if (activite.getStatut().name().equals("PLANIFIEE")) {
            activiteService.ouvrir(activite.getId());
        }
        return ResponseEntity.ok(ResponseObject.ok(nb + " cotisations générées.", nb));
    }

    /**
     * Vérifie qu'un utilisateur scopé (non-national) peut gérer cette activité.
     *
     * Règles :
     *  - National (userSectionId=null) → toujours autorisé
     *  - Activité avec createdBySectionId renseigné → doit correspondre exactement à userSectionId
     *  - Activité legacy (createdBySectionId=null, SECTION) → autorisé si cibleId == userSectionId
     *  - Activité legacy (createdBySectionId=null, TOUS) → réservé au national uniquement
     */
    private void verifierDroitGestion(Activite activite, Long userSectionId, String action) {
        if (userSectionId == null) return; // national : tout autorisé

        Long createdBySectionId = activite.getCreatedBySectionId();

        if (createdBySectionId != null) {
            // Activité avec propriétaire connu
            if (!createdBySectionId.equals(userSectionId)) {
                throw new CoskasException("Vous n'êtes pas autorisé à " + action + " cette activité.");
            }
        } else {
            // Activité legacy sans propriétaire : fallback sur cibleId
            if (activite.getCible() != CibleActivite.SECTION
                    || !userSectionId.equals(activite.getCibleId())) {
                throw new CoskasException("Vous n'êtes pas autorisé à " + action + " cette activité.");
            }
        }
    }

    @PatchMapping("/{id}/ouverture")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER', 'SUPERVISEUR')")
    @Operation(summary = "Ouvrir une activité planifiée")
    public ResponseEntity<ResponseObject<ActiviteDto>> ouvrir(@PathVariable Long id) {
        Activite activite = activiteService.findById(id);
        verifierDroitGestion(activite, SecurityUtils.getGestionSectionId(), "ouvrir");
        return ResponseEntity.ok(ResponseObject.ok("Activité ouverte.",
                CoskasBuilder.buildActiviteDto(activiteService.ouvrir(id))));
    }

    @PatchMapping("/{id}/cloture")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER', 'SUPERVISEUR')")
    @Operation(summary = "Clôturer une activité ouverte")
    public ResponseEntity<ResponseObject<ActiviteDto>> cloturer(@PathVariable Long id) {
        Activite activite = activiteService.findById(id);
        verifierDroitGestion(activite, SecurityUtils.getGestionSectionId(), "clôturer");
        return ResponseEntity.ok(ResponseObject.ok("Activité clôturée.",
                CoskasBuilder.buildActiviteDto(activiteService.cloturer(id))));
    }
}
