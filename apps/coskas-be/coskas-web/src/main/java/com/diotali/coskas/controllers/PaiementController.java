package com.diotali.coskas.controllers;

import com.diotali.coskas.core.commons.ListResponseObject;
import com.diotali.coskas.core.commons.ResponseObject;
import com.diotali.coskas.core.enums.ModePaiement;
import com.diotali.coskas.core.enums.StatutPaiement;
import com.diotali.coskas.manager.builders.CoskasBuilder;
import com.diotali.coskas.manager.dtos.InitierPaiementRequest;
import com.diotali.coskas.manager.entities.Paiement;
import com.diotali.coskas.manager.repositories.PaiementRepository;
import com.diotali.coskas.manager.responses.PaiementDto;
import com.diotali.coskas.manager.services.PaiementService;
import com.diotali.coskas.payment.dtos.PaymentInitResponse;
import com.diotali.coskas.users.entities.User;
import com.diotali.coskas.users.repositories.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/paiements")
@RequiredArgsConstructor
@Tag(name = "Paiements")
public class PaiementController {

    private final PaiementService paiementService;
    private final PaiementRepository paiementRepository;
    private final UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER', 'SUPERVISEUR')")
    @Operation(summary = "Lister les paiements avec filtres optionnels")
    public ResponseEntity<ListResponseObject<PaiementDto>> list(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Long activiteId,
            @RequestParam(required = false) String mode,
            @RequestParam(required = false) String statut) {

        ModePaiement modeEnum     = (mode   != null && !mode.isBlank())   ? ModePaiement.valueOf(mode)   : null;
        StatutPaiement statutEnum = (statut != null && !statut.isBlank()) ? StatutPaiement.valueOf(statut) : null;

        Page<Paiement> paiementsPage = paiementRepository.findWithFilters(
                activiteId, modeEnum, statutEnum, PageRequest.of(page, size));

        // Résoudre les collecteurs en une seule requête batch
        Set<Long> collecteurIds = paiementsPage.getContent().stream()
                .map(Paiement::getCollecteurId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Map<Long, User> collecteursMap = collecteurIds.isEmpty()
                ? Map.of()
                : userRepository.findAllById(collecteurIds).stream()
                        .collect(Collectors.toMap(User::getId, u -> u));

        List<PaiementDto> dtos = paiementsPage.getContent().stream()
                .map(p -> {
                    User collecteur = p.getCollecteurId() != null ? collecteursMap.get(p.getCollecteurId()) : null;
                    return CoskasBuilder.buildPaiementDto(
                            p,
                            collecteur != null ? collecteur.getEmail() : null,
                            collecteur != null ? collecteur.getRole().name() : null);
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(ListResponseObject.ok(dtos, paiementsPage.getTotalPages(), paiementsPage.getTotalElements()));
    }

    @PostMapping("/initier")
    @Operation(summary = "Initier un paiement (Wave, Orange Money, Virement ou Cash)")
    public ResponseEntity<ResponseObject<PaymentInitResponse>> initier(@Valid @RequestBody InitierPaiementRequest request) {
        PaymentInitResponse response = paiementService.initierPaiement(request);
        return ResponseEntity.ok(ResponseObject.ok("Paiement initié.", response));
    }

    @PostMapping("/webhook/{mode}")
    @Operation(summary = "Webhook de confirmation paiement (PayDunya)")
    public ResponseEntity<Void> webhook(
            @PathVariable ModePaiement mode,
            @RequestBody String payload,
            @RequestHeader(value = "X-PayDunya-Signature", required = false) String signature) {
        paiementService.traiterWebhook(mode, payload, signature);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{referenceExterne}/confirmer-virement")
    @PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER')")
    @Operation(summary = "Confirmer manuellement un virement bancaire")
    public ResponseEntity<ResponseObject<PaiementDto>> confirmerVirement(@PathVariable String referenceExterne) {
        return ResponseEntity.ok(ResponseObject.ok("Virement confirmé.",
                CoskasBuilder.buildPaiementDto(paiementService.confirmerVirement(referenceExterne))));
    }
}
