package com.diotali.coskas.controllers;

import com.diotali.coskas.core.commons.ResponseObject;
import com.diotali.coskas.manager.responses.AuditLogDto;
import com.diotali.coskas.manager.services.AuditService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/audit")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Audit Trail")
public class AuditController {

    private final AuditService auditService;

    @GetMapping
    public ResponseEntity<ResponseObject<Page<AuditLogDto>>> findAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String entityType,
            @RequestParam(required = false) String userTelephone) {
        return ResponseEntity.ok(ResponseObject.ok(
                auditService.findAll(page, size, entityType, userTelephone)
                        .map(AuditLogDto::from)));
    }

    @GetMapping("/{entityType}/{entityId}")
    public ResponseEntity<ResponseObject<Page<AuditLogDto>>> findByEntity(
            @PathVariable String entityType,
            @PathVariable Long entityId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ResponseObject.ok(
                auditService.findByEntity(entityType, entityId, page, size)
                        .map(AuditLogDto::from)));
    }
}
