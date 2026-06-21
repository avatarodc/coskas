package com.diotali.coskas.controllers;

import com.diotali.coskas.core.commons.ResponseObject;
import com.diotali.coskas.manager.builders.CoskasBuilder;
import com.diotali.coskas.manager.responses.CategorieDto;
import com.diotali.coskas.users.dtos.CategorieMembreRequest;
import com.diotali.coskas.users.services.CategorieMembreService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
@Tag(name = "Catégories de membres")
public class CategorieController {

    private final CategorieMembreService categorieService;

    @GetMapping
    @Operation(summary = "Lister les catégories actives")
    public ResponseEntity<ResponseObject<List<CategorieDto>>> listActives() {
        List<CategorieDto> data = categorieService.findAllActives().stream()
                .map(CoskasBuilder::buildCategorieDto).toList();
        return ResponseEntity.ok(ResponseObject.ok(data));
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Lister toutes les catégories")
    public ResponseEntity<ResponseObject<List<CategorieDto>>> listAll() {
        List<CategorieDto> data = categorieService.findAll().stream()
                .map(CoskasBuilder::buildCategorieDto).toList();
        return ResponseEntity.ok(ResponseObject.ok(data));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Détail d'une catégorie")
    public ResponseEntity<ResponseObject<CategorieDto>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ResponseObject.ok(CoskasBuilder.buildCategorieDto(categorieService.findById(id))));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Créer une catégorie de membre")
    public ResponseEntity<ResponseObject<CategorieDto>> create(@Valid @RequestBody CategorieMembreRequest request) {
        return ResponseEntity.ok(ResponseObject.ok("Catégorie créée.",
                CoskasBuilder.buildCategorieDto(categorieService.create(request))));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Modifier une catégorie")
    public ResponseEntity<ResponseObject<CategorieDto>> update(
            @PathVariable Long id,
            @Valid @RequestBody CategorieMembreRequest request) {
        return ResponseEntity.ok(ResponseObject.ok("Catégorie mise à jour.",
                CoskasBuilder.buildCategorieDto(categorieService.update(id, request))));
    }

    @PatchMapping("/{id}/toggle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Activer / désactiver une catégorie")
    public ResponseEntity<ResponseObject<CategorieDto>> toggle(@PathVariable Long id) {
        var result = categorieService.toggleActif(id);
        String msg = result.isActif() ? "Catégorie activée." : "Catégorie désactivée.";
        return ResponseEntity.ok(ResponseObject.ok(msg, CoskasBuilder.buildCategorieDto(result)));
    }
}
