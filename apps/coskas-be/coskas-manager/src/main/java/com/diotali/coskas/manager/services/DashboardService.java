package com.diotali.coskas.manager.services;

import com.diotali.coskas.core.enums.StatutCotisation;
import com.diotali.coskas.core.enums.StatutMembre;
import com.diotali.coskas.manager.dtos.ActiviteEnCoursDto;
import com.diotali.coskas.manager.dtos.ActiviteStatsDto;
import com.diotali.coskas.manager.dtos.DashboardStatsDto;
import com.diotali.coskas.manager.dtos.MauvaisPayeurDto;
import com.diotali.coskas.manager.dtos.PaiementRecentDto;
import com.diotali.coskas.manager.entities.Activite;
import com.diotali.coskas.manager.entities.Cotisation;
import com.diotali.coskas.manager.entities.Paiement;
import com.diotali.coskas.manager.repositories.ActiviteRepository;
import com.diotali.coskas.manager.repositories.CotisationRepository;
import com.diotali.coskas.manager.repositories.DepenseRepository;
import com.diotali.coskas.manager.repositories.MembreRepository;
import com.diotali.coskas.manager.repositories.PaiementRepository;
import org.springframework.data.domain.PageRequest;
import com.diotali.coskas.users.services.ScopeService;
import com.diotali.coskas.users.utils.SecurityUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final MembreRepository membreRepository;
    private final ActiviteRepository activiteRepository;
    private final CotisationRepository cotisationRepository;
    private final DepenseRepository depenseRepository;
    private final PaiementRepository paiementRepository;
    private final ScopeService scopeService;

    public DashboardStatsDto getStats(int annee) {
        Set<Long> sectionIds = scopeService.resoudreSectionsAccessibles(SecurityUtils.getGestionSectionId());

        long totalActifs;
        List<Cotisation> toutes;
        long totalActivites;

        if (sectionIds == null) {
            totalActifs = membreRepository.findAllByStatut(StatutMembre.ACTIF).size();
            toutes = cotisationRepository.findAllByAnnee(annee);
            totalActivites = activiteRepository.countByAnnee(annee);
        } else {
            totalActifs = membreRepository.findAllActifsInSections(sectionIds).size();
            toutes = cotisationRepository.findAllInSectionsByAnnee(sectionIds, annee);
            totalActivites = activiteRepository.countInScopeByAnnee(annee, sectionIds);
        }
        long enAttente  = toutes.stream().filter(c -> c.getStatut() == StatutCotisation.EN_ATTENTE).count();
        long partielles = toutes.stream().filter(c -> c.getStatut() == StatutCotisation.PARTIELLE).count();
        long payees     = toutes.stream().filter(c -> c.getStatut() == StatutCotisation.PAYEE).count();
        long enRetard   = toutes.stream().filter(c -> c.getStatut() == StatutCotisation.EN_RETARD).count();
        long dispensees = toutes.stream().filter(c -> c.getStatut() == StatutCotisation.DISPENSEE).count();

        BigDecimal montantDu = toutes.stream()
                .filter(c -> c.getStatut() != StatutCotisation.DISPENSEE)
                .map(Cotisation::getMontantDu)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal montantCollecte = toutes.stream()
                .map(c -> c.getMontantPaye() != null ? c.getMontantPaye() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        double taux = montantDu.compareTo(BigDecimal.ZERO) == 0 ? 0.0
                : montantCollecte.divide(montantDu, 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100)).doubleValue();

        BigDecimal totalDepenses = (sectionIds == null)
                ? depenseRepository.sumMontantByAnnee(annee)
                : depenseRepository.sumMontantInScopeByAnnee(annee, sectionIds);

        return DashboardStatsDto.builder()
                .annee(annee)
                .totalMembresActifs(totalActifs)
                .totalActivites(totalActivites)
                .totalCotisationsEnAttente(enAttente)
                .totalCotisationsPartielles(partielles)
                .totalCotisationsPayees(payees)
                .totalCotisationsEnRetard(enRetard)
                .totalCotisationsDispensees(dispensees)
                .montantTotalDu(montantDu)
                .montantTotalCollecte(montantCollecte)
                .montantTotalDepenses(totalDepenses)
                .soldeGlobal(montantCollecte.subtract(totalDepenses))
                .tauxRecouvrement(taux)
                .build();
    }

    public ActiviteStatsDto getActiviteStats(Long activiteId) {
        Activite activite = activiteRepository.findById(activiteId)
                .orElseThrow(() -> new com.diotali.coskas.core.exceptions.CoskasException(
                        com.diotali.coskas.core.exceptions.ExceptionCode.ACTIVITE_NOT_FOUND));

        Set<Long> sectionIds = scopeService.resoudreSectionsAccessibles(SecurityUtils.getGestionSectionId());

        List<Cotisation> cotisations = (sectionIds == null)
                ? cotisationRepository.findAllByActiviteId(activiteId)
                : cotisationRepository.findAllByActiviteIdInSections(activiteId, sectionIds);

        long payees     = cotisations.stream().filter(c -> c.getStatut() == StatutCotisation.PAYEE).count();
        long enAttente  = cotisations.stream().filter(c -> c.getStatut() == StatutCotisation.EN_ATTENTE
                                                        || c.getStatut() == StatutCotisation.PARTIELLE).count();
        long enRetard   = cotisations.stream().filter(c -> c.getStatut() == StatutCotisation.EN_RETARD).count();
        long dispensees = cotisations.stream().filter(c -> c.getStatut() == StatutCotisation.DISPENSEE).count();

        BigDecimal montantCollecte = cotisations.stream()
                .map(c -> c.getMontantPaye() != null ? c.getMontantPaye() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal montantDu = cotisations.stream()
                .filter(c -> c.getStatut() != StatutCotisation.DISPENSEE)
                .map(Cotisation::getMontantDu)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        double taux = montantDu.compareTo(BigDecimal.ZERO) == 0 ? 0.0
                : montantCollecte.divide(montantDu, 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100)).doubleValue();

        BigDecimal totalDepenses = depenseRepository.sumMontantByActiviteId(activiteId);

        return ActiviteStatsDto.builder()
                .activiteId(activiteId)
                .nomActivite(activite.getNom())
                .typeCotisation(activite.getTypeCotisation().name())
                .montantDefaut(activite.getMontantDefaut())
                .totalCotisations((long) cotisations.size())
                .cotisationsPayees(payees)
                .cotisationsEnAttente(enAttente)
                .cotisationsEnRetard(enRetard)
                .cotisationsDispensees(dispensees)
                .montantCollecte(montantCollecte)
                .totalDepenses(totalDepenses)
                .solde(montantCollecte.subtract(totalDepenses))
                .tauxRecouvrement(taux)
                .build();
    }

    public List<ActiviteEnCoursDto> getActivitesEnCours() {
        Set<Long> sectionIds = scopeService.resoudreSectionsAccessibles(SecurityUtils.getGestionSectionId());
        List<Activite> activites = (sectionIds == null)
                ? activiteRepository.findActivitesEnCours()
                : activiteRepository.findActivitesEnCoursInScope(sectionIds);

        return activites.stream().map(a -> {
            List<Cotisation> cots = (sectionIds == null)
                    ? cotisationRepository.findAllByActiviteId(a.getId())
                    : cotisationRepository.findAllByActiviteIdInSections(a.getId(), sectionIds);

            long payees   = cots.stream().filter(c -> c.getStatut() == StatutCotisation.PAYEE).count();
            long enRetard = cots.stream().filter(c -> c.getStatut() == StatutCotisation.EN_RETARD).count();
            BigDecimal du = cots.stream().filter(c -> c.getStatut() != StatutCotisation.DISPENSEE)
                    .map(Cotisation::getMontantDu).reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal collecte = cots.stream()
                    .map(c -> c.getMontantPaye() != null ? c.getMontantPaye() : BigDecimal.ZERO)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            double taux = du.compareTo(BigDecimal.ZERO) == 0 ? 0.0
                    : collecte.divide(du, 4, java.math.RoundingMode.HALF_UP)
                            .multiply(BigDecimal.valueOf(100)).doubleValue();

            return ActiviteEnCoursDto.builder()
                    .id(a.getId())
                    .nom(a.getNom())
                    .dateEvenement(a.getDateEvenement())
                    .statut(a.getStatut().name())
                    .totalCotisations(cots.size())
                    .cotisationsPayees(payees)
                    .cotisationsEnRetard(enRetard)
                    .montantCollecte(collecte)
                    .montantDu(du)
                    .tauxRecouvrement(taux)
                    .build();
        }).collect(Collectors.toList());
    }

    public List<PaiementRecentDto> getPaiementsRecents(int limit) {
        return paiementRepository.findRecentsPaiements(PageRequest.of(0, limit))
                .stream().map(p -> PaiementRecentDto.builder()
                        .id(p.getId())
                        .reference(p.getReference())
                        .membreNom(p.getCotisation().getMembre().getNom())
                        .membrePrenom(p.getCotisation().getMembre().getPrenom())
                        .membreTelephone(p.getCotisation().getMembre().getTelephone())
                        .activiteNom(p.getCotisation().getActivite().getNom())
                        .montantPaye(p.getMontantPaye())
                        .mode(p.getMode().name())
                        .datePaiement(p.getDatePaiement())
                        .build())
                .collect(Collectors.toList());
    }

    public List<MauvaisPayeurDto> getMauvaisPayeurs(int joursMinRetard) {
        Set<Long> sectionIds = scopeService.resoudreSectionsAccessibles(SecurityUtils.getGestionSectionId());

        List<Cotisation> retards = (sectionIds == null)
                ? cotisationRepository.findAllEnRetard()
                : cotisationRepository.findAllEnRetardInSections(sectionIds);

        LocalDate aujourdhui = LocalDate.now();

        return retards.stream()
                .filter(c -> c.getDateEcheance() != null
                        && ChronoUnit.DAYS.between(c.getDateEcheance(), aujourdhui) >= joursMinRetard)
                .map(c -> MauvaisPayeurDto.builder()
                        .membreId(c.getMembre().getId())
                        .nomComplet(c.getMembre().getPrenom() + " " + c.getMembre().getNom())
                        .telephone(c.getMembre().getTelephone())
                        .section(c.getMembre().getSection().getNom())
                        .cotisationId(c.getId())
                        .nomActivite(c.getActivite().getNom())
                        .montantDu(c.getMontantDu())
                        .montantPaye(c.getMontantPaye())
                        .montantRestant(c.getMontantRestant())
                        .dateEcheance(c.getDateEcheance())
                        .joursRetard(ChronoUnit.DAYS.between(c.getDateEcheance(), aujourdhui))
                        .build())
                .sorted((a, b) -> Long.compare(b.getJoursRetard(), a.getJoursRetard()))
                .collect(Collectors.toList());
    }
}
