package com.diotali.coskas.controllers;

import com.diotali.coskas.manager.services.RapportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rapports")
@PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER', 'SUPERVISEUR')")
@RequiredArgsConstructor
@Tag(name = "Rapports")
public class RapportController {

    private final RapportService rapportService;

    // ── Rapport par activité ──────────────────────────────────────────────────

    @GetMapping("/activite/{id}/pdf")
    @Operation(summary = "Rapport cotisations d'une activité — PDF")
    public ResponseEntity<byte[]> activitePdf(@PathVariable Long id) {
        byte[] bytes = rapportService.genererRapportActivitePdf(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"rapport-activite-" + id + ".pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(bytes);
    }

    @GetMapping("/activite/{id}/excel")
    @Operation(summary = "Rapport cotisations d'une activité — Excel")
    public ResponseEntity<byte[]> activiteExcel(@PathVariable Long id) {
        byte[] bytes = rapportService.genererRapportActiviteExcel(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"rapport-activite-" + id + ".xlsx\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(bytes);
    }

    // ── Rapport annuel global ─────────────────────────────────────────────────

    @GetMapping("/annuel/{annee}/pdf")
    @Operation(summary = "Rapport annuel global — PDF")
    public ResponseEntity<byte[]> annuelPdf(@PathVariable int annee) {
        byte[] bytes = rapportService.genererRapportAnnuelPdf(annee);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"rapport-annuel-" + annee + ".pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(bytes);
    }

    @GetMapping("/annuel/{annee}/excel")
    @Operation(summary = "Rapport annuel global — Excel")
    public ResponseEntity<byte[]> annuelExcel(@PathVariable int annee) {
        byte[] bytes = rapportService.genererRapportAnnuelExcel(annee);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"rapport-annuel-" + annee + ".xlsx\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(bytes);
    }

    // ── Liste mauvais payeurs ─────────────────────────────────────────────────

    @GetMapping("/mauvais-payeurs/pdf")
    @Operation(summary = "Liste des mauvais payeurs — PDF")
    public ResponseEntity<byte[]> mauvaisPayeursPdf() {
        byte[] bytes = rapportService.genererListeMauvaisPayeursPdf();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"mauvais-payeurs.pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(bytes);
    }

    @GetMapping("/mauvais-payeurs/excel")
    @Operation(summary = "Liste des mauvais payeurs — Excel")
    public ResponseEntity<byte[]> mauvaisPayeursExcel() {
        byte[] bytes = rapportService.genererListeMauvaisPayeursExcel();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"mauvais-payeurs.xlsx\"")
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(bytes);
    }
}
