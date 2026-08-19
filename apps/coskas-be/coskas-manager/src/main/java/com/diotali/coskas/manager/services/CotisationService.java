package com.diotali.coskas.manager.services;

import com.diotali.coskas.core.enums.*;
import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.core.strategy.CotisationCalculStrategy;
import com.diotali.coskas.manager.dtos.AjustementCotisationRequest;
import com.diotali.coskas.manager.dtos.DispenseCotisationRequest;
import com.diotali.coskas.manager.entities.Activite;
import com.diotali.coskas.manager.entities.Cotisation;
import com.diotali.coskas.manager.entities.Membre;
import com.diotali.coskas.manager.repositories.CotisationRepository;
import com.diotali.coskas.manager.repositories.MembreRepository;
import com.diotali.coskas.notif.dtos.NotificationRequest;
import com.diotali.coskas.notif.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class CotisationService {

    private final CotisationRepository cotisationRepository;
    private final MembreRepository membreRepository;
    private final List<CotisationCalculStrategy> strategies;
    private final AuditService auditService;
    private final NotificationService notificationService;

    private static final DateTimeFormatter DATE_FR = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private CotisationCalculStrategy getStrategy(TypeCotisation type) {
        return strategies.stream()
                .filter(s -> s.supportsType(type))
                .findFirst()
                .orElseThrow(() -> new CoskasException("Stratégie de cotisation non trouvée pour le type : " + type));
    }

    /**
     * @param scopeSections null = portée nationale (tous les membres), sinon IDs des sections accessibles.
     */
    @Transactional
    public List<Cotisation> genererCotisations(Activite activite, LocalDate dateEcheance,
                                               Collection<Long> scopeSections) {
        if (activite.getStatut() == StatutActivite.CLOTUREE) {
            throw new CoskasException(ExceptionCode.ACTIVITE_CLOTUREE);
        }

        List<Membre> membres = switch (activite.getCible()) {
            case TOUS -> scopeSections == null
                    ? membreRepository.findAllActifs()
                    : membreRepository.findAllActifsInSections(scopeSections);
            // scopeSections = hiérarchie complète de la section cible (calculée par le controller)
            case SECTION -> scopeSections != null
                    ? membreRepository.findAllActifsInSections(scopeSections)
                    : membreRepository.findAllActiveBySection(activite.getCibleId());
            case CATEGORIE -> membreRepository.findAllActiveByCategorie(activite.getCibleId());
        };

        List<Cotisation> cotisations = new ArrayList<>();
        for (Membre membre : membres) {
            if (cotisationRepository.existsByMembreIdAndActiviteId(membre.getId(), activite.getId())) {
                continue;
            }
            BigDecimal montant = getStrategy(activite.getTypeCotisation())
                    .calculerMontant(activite.getMontantDefaut(), null);

            Cotisation c = Cotisation.builder()
                    .membre(membre)
                    .activite(activite)
                    .montantDu(montant)
                    .dateEcheance(dateEcheance)
                    .statut(StatutCotisation.EN_ATTENTE)
                    .build();
            cotisations.add(c);
        }

        List<Cotisation> saved = cotisationRepository.saveAll(cotisations);
        log.info("Généré {} cotisations pour l'activité '{}'", saved.size(), activite.getNom());

        envoyerSmsGeneration(saved, activite, dateEcheance);
        return saved;
    }

    private void envoyerSmsGeneration(List<Cotisation> cotisations, Activite activite, LocalDate echeance) {
        String nomActivite = activite.getNom();
        String echeanceStr = echeance != null ? echeance.format(DATE_FR) : "non définie";

        List<NotificationRequest> notifications = cotisations.stream()
                .filter(c -> c.getMembre().getTelephone() != null
                          && !c.getMembre().getTelephone().isBlank())
                .map(c -> {
                    Membre m = c.getMembre();
                    String montant = c.getMontantDu().toBigInteger().toString()
                                     + " FCFA";
                    String message = String.format(
                            "Assalamu Alaikum %s, votre cotisation de %s pour " +
                            "\"%s\" est ouverte. Echeance: %s. Merci. - COSKAS",
                            m.getPrenom(), montant, nomActivite, echeanceStr);

                    return NotificationRequest.builder()
                            .membreId(m.getId())
                            .telephone(m.getTelephone())
                            .nomMembre(m.getPrenom() + " " + m.getNom())
                            .message(message)
                            .canal(CanalNotification.SMS)
                            .build();
                })
                .toList();

        if (!notifications.isEmpty()) {
            log.info("Envoi de {} SMS de génération pour '{}'", notifications.size(), nomActivite);
            notificationService.envoyerEnBatch(notifications);
        }
    }

    @Transactional
    public Cotisation ajusterMontant(Long cotisationId, AjustementCotisationRequest request) {
        Cotisation cotisation = findById(cotisationId);

        if (cotisation.getStatut() == StatutCotisation.PAYEE) {
            throw new CoskasException(ExceptionCode.COTISATION_DEJA_PAYEE);
        }

        TypeCotisation type = cotisation.getActivite().getTypeCotisation();
        getStrategy(type).validerAjustement(
                cotisation.getMontantDu(), request.montantAjuste(), request.motif());

        cotisation.setMontantAjuste(request.montantAjuste());
        cotisation.setMotifAjustement(request.motif());
        cotisation.setMontantDu(request.montantAjuste());
        Cotisation saved = cotisationRepository.save(cotisation);
        auditService.log("COTISATION_AJUSTEE", "Cotisation", saved.getId(), "Nouveau montant: " + request.montantAjuste());
        return saved;
    }

    @Transactional
    public Cotisation dispenser(Long cotisationId, DispenseCotisationRequest request) {
        if (request.getMotif() == null || request.getMotif().isBlank()) {
            throw new CoskasException(ExceptionCode.MOTIF_REQUIS);
        }
        Cotisation cotisation = findById(cotisationId);
        cotisation.setStatut(StatutCotisation.DISPENSEE);
        cotisation.setDispenseMotif(request.getMotif());
        Cotisation saved = cotisationRepository.save(cotisation);
        auditService.log("COTISATION_DISPENSEE", "Cotisation", saved.getId(), request.getMotif());
        return saved;
    }

    @Transactional
    public void mettreAJourRetards() {
        List<Cotisation> retards = cotisationRepository
                .findRetardsEtProches(LocalDate.now().minusDays(1));
        retards.forEach(c -> {
            if (c.getDateEcheance().isBefore(LocalDate.now())) {
                c.setStatut(StatutCotisation.EN_RETARD);
            }
        });
        cotisationRepository.saveAll(retards);
    }

    public Page<Cotisation> findByMembre(Long membreId, Pageable pageable, Collection<Long> scopeSections) {
        if (scopeSections == null) return cotisationRepository.findAllByMembreId(membreId, pageable);
        return cotisationRepository.findPageByMembreIdInSections(membreId, scopeSections, pageable);
    }

    public Page<Cotisation> findByActivite(Long activiteId, Pageable pageable, Collection<Long> scopeSections) {
        if (scopeSections == null) return cotisationRepository.findAllByActiviteId(activiteId, pageable);
        return cotisationRepository.findPageByActiviteIdInSections(activiteId, scopeSections, pageable);
    }

    public Cotisation findById(Long id) {
        return cotisationRepository.findById(id)
                .orElseThrow(() -> new CoskasException(ExceptionCode.COTISATION_NOT_FOUND));
    }
}
