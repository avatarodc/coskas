package com.diotali.coskas.controllers;

import com.diotali.coskas.core.commons.ListResponseObject;
import com.diotali.coskas.core.commons.ResponseObject;
import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.manager.builders.CoskasBuilder;
import com.diotali.coskas.manager.dtos.MembreRequest;
import com.diotali.coskas.manager.responses.MembreDto;
import com.diotali.coskas.manager.services.MembreService;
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
import org.springframework.web.multipart.MultipartFile;

import com.diotali.coskas.core.enums.StatutMembre;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/membres")
@RequiredArgsConstructor
@Tag(name = "Membres")
public class MembreController {

    private static final Set<String> EXCEL_CONTENT_TYPES = Set.of(
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "application/vnd.ms-excel"
    );

    private final MembreService membreService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_REGIONAL', 'ADMIN_SECTION', 'TRESORIER', 'SUPERVISEUR', 'COLLECTEUR')")
    @Operation(summary = "Lister les membres")
    public ResponseEntity<ListResponseObject<MembreDto>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(required = false) StatutMembre statut,
            @RequestParam(required = false) Long filterSectionId) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by("nom").ascending());
        Page<MembreDto> result = membreService.findAll(search, statut, filterSectionId, pageable)
                .map(CoskasBuilder::buildMembreDto);
        return ResponseEntity.ok(ListResponseObject.ok(result.getContent(), result.getTotalPages(), result.getTotalElements()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER', 'SUPERVISEUR', 'COLLECTEUR')")
    @Operation(summary = "Détail d'un membre")
    public ResponseEntity<ResponseObject<MembreDto>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ResponseObject.ok(CoskasBuilder.buildMembreDto(membreService.findById(id))));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_REGIONAL', 'ADMIN_SECTION', 'TRESORIER', 'SUPERVISEUR')")
    @Operation(summary = "Créer un membre")
    public ResponseEntity<ResponseObject<MembreDto>> create(@Valid @RequestBody MembreRequest request) {
        return ResponseEntity.ok(ResponseObject.ok("Membre créé.",
                CoskasBuilder.buildMembreDto(membreService.create(request))));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_REGIONAL', 'ADMIN_SECTION', 'TRESORIER', 'SUPERVISEUR')")
    @Operation(summary = "Modifier un membre")
    public ResponseEntity<ResponseObject<MembreDto>> update(@PathVariable Long id, @Valid @RequestBody MembreRequest request) {
        return ResponseEntity.ok(ResponseObject.ok("Membre mis à jour.",
                CoskasBuilder.buildMembreDto(membreService.update(id, request))));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'ADMIN_REGIONAL', 'ADMIN_SECTION')")
    @Operation(summary = "Supprimer (soft delete) un membre")
    public ResponseEntity<ResponseObject<Void>> delete(@PathVariable Long id) {
        membreService.softDelete(id);
        return ResponseEntity.ok(ResponseObject.ok("Membre supprimé.", null));
    }

    @GetMapping("/template")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Télécharger le modèle Excel d'import")
    public ResponseEntity<byte[]> downloadTemplate() {
        byte[] file = membreService.genererTemplate();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "at" +
                        " tachment; filename=\"template-membres.xlsx\"")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(file);
    }

    @PostMapping("/import")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Importer des membres depuis un fichier Excel")
    public ResponseEntity<ResponseObject<Object>> importExcel(
            @RequestParam("file") MultipartFile file,
            @RequestParam("sectionId") Long sectionId,
            @RequestParam(value = "categorieId", required = false) Long categorieId) {
        if (file.isEmpty()) {
            throw new CoskasException("Fichier vide ou absent.");
        }
        String contentType = file.getContentType();
        if (contentType == null || !EXCEL_CONTENT_TYPES.contains(contentType)) {
            throw new CoskasException("Fichier Excel (.xlsx) requis.");
        }
        String filename = file.getOriginalFilename();
        if (filename == null || (!filename.toLowerCase().endsWith(".xlsx") && !filename.toLowerCase().endsWith(".xls"))) {
            throw new CoskasException("Extension de fichier non autorisée. Seuls .xlsx et .xls sont acceptés.");
        }
        Object result = membreService.importFromExcel(file, sectionId, categorieId);
        return ResponseEntity.ok(ResponseObject.ok("Import terminé.", result));
    }
}
