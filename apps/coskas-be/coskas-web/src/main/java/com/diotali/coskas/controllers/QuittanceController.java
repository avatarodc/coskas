package com.diotali.coskas.controllers;

import com.diotali.coskas.core.commons.ResponseObject;
import com.diotali.coskas.manager.entities.Quittance;
import com.diotali.coskas.manager.services.QuittanceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/quittances")
@RequiredArgsConstructor
@Tag(name = "Quittances")
public class QuittanceController {

    private final QuittanceService quittanceService;

    @GetMapping("/{reference}")
    @Operation(summary = "Consulter une quittance par sa référence")
    public ResponseEntity<ResponseObject<Quittance>> getByReference(@PathVariable String reference) {
        return ResponseEntity.ok(ResponseObject.ok(quittanceService.findByReference(reference)));
    }

    @GetMapping("/{reference}/pdf")
    @Operation(summary = "Télécharger la quittance en PDF")
    public ResponseEntity<byte[]> downloadPdf(@PathVariable String reference) {
        byte[] pdf = quittanceService.genererPdf(reference);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"quittance-" + reference + ".pdf\"")
                .body(pdf);
    }
}
