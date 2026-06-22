package com.diotali.coskas.controllers;

import com.diotali.coskas.core.commons.ResponseObject;
import com.diotali.coskas.manager.builders.CoskasBuilder;
import com.diotali.coskas.manager.responses.SectionDto;
import com.diotali.coskas.users.dtos.SectionRequest;
import com.diotali.coskas.users.entities.Section;
import com.diotali.coskas.users.services.ScopeService;
import com.diotali.coskas.users.services.SectionService;
import com.diotali.coskas.users.utils.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/sections")
@RequiredArgsConstructor
@Tag(name = "Sections")
public class SectionController {

    private final SectionService sectionService;
    private final ScopeService scopeService;

    @GetMapping
    @Operation(summary = "Lister les sections actives")
    public ResponseEntity<ResponseObject<List<SectionDto>>> listActives() {
        List<SectionDto> data = sectionService.findAllActives().stream()
                .map(CoskasBuilder::buildSectionDto).toList();
        return ResponseEntity.ok(ResponseObject.ok(data));
    }

    @GetMapping("/accessible")
    @Operation(summary = "Sections accessibles selon le scope de l'utilisateur connecté")
    public ResponseEntity<ResponseObject<List<SectionDto>>> listAccessible() {
        Set<Long> accessible = scopeService.resoudreSectionsAccessibles(SecurityUtils.getGestionSectionId());
        List<Section> sections = sectionService.findAllActives();
        if (accessible != null) {
            sections = sections.stream().filter(s -> accessible.contains(s.getId())).toList();
        }
        List<SectionDto> data = sections.stream().map(CoskasBuilder::buildSectionDto).toList();
        return ResponseEntity.ok(ResponseObject.ok(data));
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Lister toutes les sections (actives et inactives)")
    public ResponseEntity<ResponseObject<List<SectionDto>>> listAll() {
        List<SectionDto> data = sectionService.findAll().stream()
                .map(CoskasBuilder::buildSectionDto).toList();
        return ResponseEntity.ok(ResponseObject.ok(data));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Détail d'une section")
    public ResponseEntity<ResponseObject<SectionDto>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ResponseObject.ok(CoskasBuilder.buildSectionDto(sectionService.findById(id))));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Créer une section")
    public ResponseEntity<ResponseObject<SectionDto>> create(@Valid @RequestBody SectionRequest request) {
        return ResponseEntity.ok(ResponseObject.ok("Section créée.",
                CoskasBuilder.buildSectionDto(sectionService.create(request))));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Modifier une section")
    public ResponseEntity<ResponseObject<SectionDto>> update(
            @PathVariable Long id,
            @Valid @RequestBody SectionRequest request) {
        return ResponseEntity.ok(ResponseObject.ok("Section mise à jour.",
                CoskasBuilder.buildSectionDto(sectionService.update(id, request))));
    }

    @PatchMapping("/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Activer / désactiver une section")
    public ResponseEntity<ResponseObject<SectionDto>> toggle(@PathVariable Long id) {
        var result = sectionService.toggleActif(id);
        String msg = result.isActif() ? "Section activée." : "Section désactivée.";
        return ResponseEntity.ok(ResponseObject.ok(msg, CoskasBuilder.buildSectionDto(result)));
    }
}
