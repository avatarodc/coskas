package com.diotali.coskas.controllers;

import com.diotali.coskas.core.commons.ResponseObject;
import com.diotali.coskas.manager.builders.CoskasBuilder;
import com.diotali.coskas.manager.dtos.TypeActiviteRequest;
import com.diotali.coskas.manager.responses.TypeActiviteDto;
import com.diotali.coskas.manager.services.TypeActiviteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/types-activite")
@RequiredArgsConstructor
@Tag(name = "Types d'activité")
public class TypeActiviteController {

    private final TypeActiviteService typeActiviteService;

    @GetMapping
    @Operation(summary = "Lister tous les types d'activité actifs")
    public ResponseEntity<ResponseObject<List<TypeActiviteDto>>> listActifs() {
        List<TypeActiviteDto> data = typeActiviteService.findAllActifs().stream()
                .map(CoskasBuilder::buildTypeActiviteDto).toList();
        return ResponseEntity.ok(ResponseObject.ok(data));
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Lister tous les types (actifs et inactifs)")
    public ResponseEntity<ResponseObject<List<TypeActiviteDto>>> listAll() {
        List<TypeActiviteDto> data = typeActiviteService.findAll().stream()
                .map(CoskasBuilder::buildTypeActiviteDto).toList();
        return ResponseEntity.ok(ResponseObject.ok(data));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Détail d'un type d'activité")
    public ResponseEntity<ResponseObject<TypeActiviteDto>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ResponseObject.ok(CoskasBuilder.buildTypeActiviteDto(typeActiviteService.findById(id))));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Créer un type d'activité")
    public ResponseEntity<ResponseObject<TypeActiviteDto>> create(@Valid @RequestBody TypeActiviteRequest request) {
        return ResponseEntity.ok(ResponseObject.ok("Type d'activité créé.",
                CoskasBuilder.buildTypeActiviteDto(typeActiviteService.create(request))));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Modifier un type d'activité")
    public ResponseEntity<ResponseObject<TypeActiviteDto>> update(
            @PathVariable Long id,
            @Valid @RequestBody TypeActiviteRequest request) {
        return ResponseEntity.ok(ResponseObject.ok("Type d'activité mis à jour.",
                CoskasBuilder.buildTypeActiviteDto(typeActiviteService.update(id, request))));
    }

    @PatchMapping("/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Activer / désactiver un type d'activité")
    public ResponseEntity<ResponseObject<TypeActiviteDto>> toggle(@PathVariable Long id) {
        var result = typeActiviteService.toggleActif(id);
        String msg = result.isActif() ? "Type activé." : "Type désactivé.";
        return ResponseEntity.ok(ResponseObject.ok(msg, CoskasBuilder.buildTypeActiviteDto(result)));
    }
}
