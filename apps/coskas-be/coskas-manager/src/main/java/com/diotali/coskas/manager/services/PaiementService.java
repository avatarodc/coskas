package com.diotali.coskas.manager.services;

import com.diotali.coskas.core.enums.ModePaiement;
import com.diotali.coskas.core.enums.StatutCotisation;
import com.diotali.coskas.core.enums.StatutPaiement;
import com.diotali.coskas.core.events.PaiementSuccesEvent;
import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.core.strategy.CotisationCalculStrategy;
import com.diotali.coskas.core.utils.Generator;
import com.diotali.coskas.manager.dtos.InitierPaiementRequest;
import com.diotali.coskas.manager.entities.Cotisation;
import com.diotali.coskas.manager.entities.Paiement;
import com.diotali.coskas.manager.entities.PaiementLog;
import com.diotali.coskas.manager.entities.Quittance;
import com.diotali.coskas.manager.repositories.CotisationRepository;
import com.diotali.coskas.manager.repositories.PaiementLogRepository;
import com.diotali.coskas.manager.repositories.PaiementRepository;
import com.diotali.coskas.manager.repositories.QuittanceRepository;
import com.diotali.coskas.payment.dtos.PaymentInitResponse;
import com.diotali.coskas.payment.dtos.PaymentRequest;
import com.diotali.coskas.payment.gateway.PaymentGateway;
import com.diotali.coskas.payment.service.PaymentService;
import com.diotali.coskas.users.utils.SecurityUtils;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaiementService {

    private final PaiementRepository paiementRepository;
    private final PaiementLogRepository paiementLogRepository;
    private final CotisationRepository cotisationRepository;
    private final QuittanceRepository quittanceRepository;
    private final PaymentService paymentService;
    private final List<CotisationCalculStrategy> strategies;
    private final AuditService auditService;
    private final ApplicationEventPublisher eventPublisher;
    private final ObjectMapper objectMapper;

    private CotisationCalculStrategy getStrategy(Cotisation cotisation) {
        return strategies.stream()
                .filter(s -> s.supportsType(cotisation.getActivite().getTypeCotisation()))
                .findFirst()
                .orElseThrow(() -> new CoskasException("Stratégie non trouvée."));
    }

    @Transactional
    public PaymentInitResponse initierPaiement(InitierPaiementRequest request) {
        Cotisation cotisation = cotisationRepository.findById(request.getCotisationId())
                .orElseThrow(() -> new CoskasException(ExceptionCode.COTISATION_NOT_FOUND));

        if (cotisation.getStatut() == StatutCotisation.PAYEE) {
            throw new CoskasException(ExceptionCode.COTISATION_DEJA_PAYEE);
        }
        if (cotisation.getStatut() == StatutCotisation.DISPENSEE) {
            throw new CoskasException("Cette cotisation est dispensée.");
        }

        BigDecimal montantRestant = cotisation.getMontantRestant();
        if (request.getMontant().compareTo(montantRestant) > 0) {
            throw new CoskasException(ExceptionCode.PAIEMENT_MONTANT_SUPERIEUR);
        }

        // Validation par la stratégie (FIXE vérifie montant exact)
        getStrategy(cotisation).validerPaiement(cotisation.getMontantDu(), request.getMontant());

        // Créer le paiement en base
        Paiement paiement = Paiement.builder()
                .reference(Generator.referencePaiement())
                .cotisation(cotisation)
                .montantPaye(request.getMontant())
                .mode(request.getMode())
                .statut(StatutPaiement.INIT)
                .notes(request.getNotes())
                .collecteurId(SecurityUtils.getUserId())
                .build();
        paiement = paiementRepository.save(paiement);

        // Appel au gateway de paiement
        PaymentRequest paymentRequest = PaymentRequest.builder()
                .referenceInterne(paiement.getReference())
                .montant(request.getMontant())
                .description("Cotisation COSKAS - " + cotisation.getActivite().getNom())
                .telephoneMembre(cotisation.getMembre().getTelephone())
                .emailMembre(cotisation.getMembre().getEmail())
                .nomMembre(cotisation.getMembre().getNom() + " " + cotisation.getMembre().getPrenom())
                .mode(request.getMode())
                .returnUrl(request.getReturnUrl())
                .callbackUrl("/api/paiements/webhook/" + request.getMode())
                .build();

        PaymentInitResponse response = paymentService.initier(paymentRequest);

        // Mettre à jour le paiement avec la référence externe
        paiement.setReferenceExterne(response.getReferenceExterne());
        paiement.setStatut(response.getStatut());
        paiementRepository.save(paiement);

        journaliser(paiement, "INITIATION", "mode=" + request.getMode() + " montant=" + request.getMontant());

        // Pour CASH et VIREMENT confirmé immédiatement : finaliser
        if (response.getStatut() == StatutPaiement.SUCCES) {
            finaliserPaiement(paiement, cotisation);
        }

        return response;
    }

    @Transactional
    public void traiterWebhook(ModePaiement mode, String payload, String signature) {
        // 1. Vérifier la signature HMAC — lève une exception si invalide
        PaymentGateway gateway = paymentService.getGateway(mode);
        gateway.handleWebhook(payload, signature);

        try {
            JsonNode json = objectMapper.readTree(payload);

            // 2. Extraire la référence externe (token PayDunya)
            String referenceExterne = json.path("token").asText();
            if (referenceExterne.isBlank()) {
                log.warn("[WEBHOOK {}] Référence externe absente dans le payload.", mode);
                return;
            }

            // 3. Retrouver le paiement en base
            Paiement paiement = paiementRepository.findByReferenceExterne(referenceExterne).orElse(null);
            if (paiement == null) {
                log.warn("[WEBHOOK {}] Paiement introuvable pour référence {}.", mode, referenceExterne);
                return;
            }

            // 4. Idempotence : ignorer les doublons de webhook
            if (paiement.getStatut() == StatutPaiement.SUCCES) {
                log.info("[WEBHOOK {}] Doublon ignoré — paiement {} déjà SUCCES.", mode, referenceExterne);
                return;
            }

            // 5. Vérifier que le statut du webhook indique un succès
            String statusWebhook = json.path("status").asText("");
            if (!"completed".equalsIgnoreCase(statusWebhook)) {
                log.info("[WEBHOOK {}] Statut '{}' ignoré pour paiement {}.", mode, statusWebhook, referenceExterne);
                return;
            }

            // 6. Valider la cohérence du montant (ne jamais faire confiance au montant externe)
            JsonNode invoiceNode = json.path("invoice");
            if (!invoiceNode.isMissingNode()) {
                BigDecimal montantWebhook = invoiceNode.path("total_amount").decimalValue();
                if (montantWebhook.compareTo(BigDecimal.ZERO) > 0
                        && paiement.getMontantPaye().compareTo(montantWebhook) != 0) {
                    log.error("[WEBHOOK {}] Incohérence de montant — attendu={} reçu={} pour ref={}.",
                            mode, paiement.getMontantPaye(), montantWebhook, referenceExterne);
                    throw new CoskasException("Montant du webhook incohérent avec le montant enregistré.");
                }
            }

            // 7. Finaliser
            finaliserPaiement(paiement, paiement.getCotisation());
            journaliser(paiement, "WEBHOOK_" + mode, "ref=" + referenceExterne);
            log.info("[WEBHOOK {}] Paiement {} finalisé avec succès.", mode, referenceExterne);

        } catch (CoskasException e) {
            throw e;
        } catch (Exception e) {
            log.error("[WEBHOOK {}] Erreur de traitement : {}", mode, e.getMessage(), e);
            throw new CoskasException("Erreur traitement webhook : " + e.getMessage());
        }
    }

    @Transactional
    public Paiement confirmerVirement(String referenceExterne) {
        Paiement paiement = paiementRepository.findByReferenceExterne(referenceExterne)
                .orElseThrow(() -> new CoskasException(ExceptionCode.PAIEMENT_NOT_FOUND));
        Cotisation cotisation = paiement.getCotisation();
        finaliserPaiement(paiement, cotisation);
        journaliser(paiement, "CONFIRMATION_VIREMENT", "confirmé manuellement");
        return paiement;
    }

    private void finaliserPaiement(Paiement paiement, Cotisation cotisation) {
        paiement.setStatut(StatutPaiement.SUCCES);
        paiement.setDatePaiement(LocalDateTime.now());
        paiementRepository.save(paiement);

        BigDecimal totalPaye = cotisation.getMontantPaye().add(paiement.getMontantPaye());
        cotisation.setMontantPaye(totalPaye);
        cotisation.setStatut(totalPaye.compareTo(cotisation.getMontantDu()) >= 0
                ? StatutCotisation.PAYEE : StatutCotisation.PARTIELLE);
        cotisationRepository.save(cotisation);

        // Générer la quittance
        Quittance quittance = Quittance.builder()
                .reference(Generator.referenceQuittance())
                .paiement(paiement)
                .montant(paiement.getMontantPaye())
                .qrCodeData("COSKAS|" + paiement.getReference() + "|" + paiement.getMontantPaye())
                .build();
        quittanceRepository.save(quittance);
        log.info("Paiement {} finalisé, quittance {} générée.", paiement.getReference(), quittance.getReference());
        auditService.log("PAIEMENT_ENREGISTRE", "Paiement", paiement.getId(), "Montant: " + paiement.getMontantPaye() + " FCFA");

        // Notifier le dashboard en temps réel via un ApplicationEvent (découplage manager → web)
        String membreNom = cotisation.getMembre().getPrenom() + " " + cotisation.getMembre().getNom();
        eventPublisher.publishEvent(new PaiementSuccesEvent(membreNom, paiement.getMontantPaye(), cotisation.getActivite().getNom()));
    }

    private void journaliser(Paiement paiement, String evenement, String payload) {
        paiementLogRepository.save(PaiementLog.builder()
                .paiement(paiement)
                .evenement(evenement)
                .payload(payload)
                .build());
    }
}
