package com.diotali.coskas.controllers;

import com.diotali.coskas.core.commons.ResponseObject;
import com.diotali.coskas.manager.builders.CoskasBuilder;
import com.diotali.coskas.manager.dtos.DepenseRequest;
import com.diotali.coskas.manager.dtos.DepenseSummaryDto;
import com.diotali.coskas.manager.entities.Depense;
import com.diotali.coskas.manager.responses.DepenseDto;
import com.diotali.coskas.manager.services.DepenseService;
import com.diotali.coskas.services.FichierService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequiredArgsConstructor
@Tag(name = "Dépenses")
public class DepenseController {

    private final DepenseService depenseService;
    private final FichierService fichierService;

    @GetMapping("/api/activites/{activiteId}/depenses")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER', 'SUPERVISEUR')")
    @Operation(summary = "Lister les dépenses d'une activité")
    public ResponseEntity<ResponseObject<List<DepenseDto>>> list(@PathVariable Long activiteId) {
        List<DepenseDto> data = depenseService.findByActivite(activiteId).stream()
                .map(CoskasBuilder::buildDepenseDto).toList();
        return ResponseEntity.ok(ResponseObject.ok(data));
    }

    @GetMapping("/api/activites/{activiteId}/depenses/summary")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER', 'SUPERVISEUR')")
    @Operation(summary = "Résumé financier d'une activité (cotisations collectées vs dépenses)")
    public ResponseEntity<ResponseObject<DepenseSummaryDto>> summary(@PathVariable Long activiteId) {
        return ResponseEntity.ok(ResponseObject.ok(depenseService.getSummary(activiteId)));
    }

    @PostMapping("/api/activites/{activiteId}/depenses")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Enregistrer une dépense pour une activité")
    public ResponseEntity<ResponseObject<DepenseDto>> create(
            @PathVariable Long activiteId,
            @Valid @RequestBody DepenseRequest request) {
        return ResponseEntity.ok(ResponseObject.ok("Dépense enregistrée.",
                CoskasBuilder.buildDepenseDto(depenseService.creer(activiteId, request))));
    }

    @PutMapping("/api/depenses/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Modifier une dépense")
    public ResponseEntity<ResponseObject<DepenseDto>> update(
            @PathVariable Long id,
            @Valid @RequestBody DepenseRequest request) {
        return ResponseEntity.ok(ResponseObject.ok("Dépense mise à jour.",
                CoskasBuilder.buildDepenseDto(depenseService.modifier(id, request))));
    }

    @PatchMapping("/api/depenses/{id}/rembourser")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Marquer une dépense comme remboursée")
    public ResponseEntity<ResponseObject<Void>> marquerRembourse(@PathVariable Long id) {
        depenseService.marquerRembourse(id);
        return ResponseEntity.ok(ResponseObject.ok("Dépense marquée comme remboursée.", null));
    }

    @DeleteMapping("/api/depenses/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Supprimer une dépense (et son justificatif si présent)")
    public ResponseEntity<ResponseObject<Void>> delete(@PathVariable Long id) {
        Depense depense = depenseService.findById(id);
        if (depense.getJustificatifChemin() != null) {
            fichierService.supprimer(depense.getJustificatifChemin());
        }
        depenseService.supprimer(id);
        return ResponseEntity.ok(ResponseObject.ok("Dépense supprimée.", null));
    }

    @PostMapping(value = "/api/depenses/{id}/justificatif", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Uploader ou remplacer le justificatif d'une dépense (JPEG, PNG, WebP, PDF — max 10 Mo)")
    public ResponseEntity<ResponseObject<DepenseDto>> uploadJustificatif(
            @PathVariable Long id,
            @RequestParam("fichier") MultipartFile fichier) {
        String chemin = fichierService.stocker(fichier, "depenses");
        String ancienChemin = depenseService.attacherJustificatif(
                id,
                fichier.getOriginalFilename(),
                chemin,
                fichier.getContentType());
        fichierService.supprimer(ancienChemin);
        return ResponseEntity.ok(ResponseObject.ok("Justificatif uploadé.",
                CoskasBuilder.buildDepenseDto(depenseService.findById(id))));
    }

    @GetMapping("/api/depenses/{id}/justificatif")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER', 'SUPERVISEUR')")
    @Operation(summary = "Télécharger le justificatif d'une dépense")
    public ResponseEntity<Resource> downloadJustificatif(@PathVariable Long id) {
        Depense depense = depenseService.findById(id);
        if (depense.getJustificatifChemin() == null) {
            return ResponseEntity.notFound().build();
        }
        Resource resource = fichierService.charger(depense.getJustificatifChemin());
        String contentType = depense.getJustificatifTypeMime() != null
                ? depense.getJustificatifTypeMime()
                : MediaType.APPLICATION_OCTET_STREAM_VALUE;
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + depense.getJustificatifNomOriginal() + "\"")
                .body(resource);
    }

    @DeleteMapping("/api/depenses/{id}/justificatif")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Supprimer le justificatif d'une dépense")
    public ResponseEntity<ResponseObject<Void>> deleteJustificatif(@PathVariable Long id) {
        String ancienChemin = depenseService.detacherJustificatif(id);
        fichierService.supprimer(ancienChemin);
        return ResponseEntity.ok(ResponseObject.ok("Justificatif supprimé.", null));
    }
}
