package com.diotali.coskas.manager.services;

import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.manager.dtos.DepenseRequest;
import com.diotali.coskas.manager.dtos.DepenseSummaryDto;
import com.diotali.coskas.manager.entities.Activite;
import com.diotali.coskas.manager.entities.Depense;
import com.diotali.coskas.manager.repositories.ActiviteRepository;
import com.diotali.coskas.manager.repositories.CotisationRepository;
import com.diotali.coskas.manager.repositories.DepenseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DepenseService {

    private final DepenseRepository depenseRepository;
    private final ActiviteRepository activiteRepository;
    private final CotisationRepository cotisationRepository;

    public List<Depense> findByActivite(Long activiteId) {
        activiteRepository.findById(activiteId)
                .orElseThrow(() -> new CoskasException(ExceptionCode.ACTIVITE_NOT_FOUND));
        return depenseRepository.findAllByActiviteIdOrderByDateDepenseDesc(activiteId);
    }

    public Depense findById(Long id) {
        return depenseRepository.findById(id)
                .orElseThrow(() -> new CoskasException(ExceptionCode.DEPENSE_NOT_FOUND));
    }

    @Transactional
    public Depense creer(Long activiteId, DepenseRequest request) {
        Activite activite = activiteRepository.findById(activiteId)
                .orElseThrow(() -> new CoskasException(ExceptionCode.ACTIVITE_NOT_FOUND));

        Long userId = extraireUserId();

        Depense depense = Depense.builder()
                .activite(activite)
                .libelle(request.getLibelle())
                .categorie(request.getCategorie())
                .montant(request.getMontant())
                .dateDepense(request.getDateDepense())
                .payePar(request.getPayePar())
                .referenceJustificatif(request.getReferenceJustificatif())
                .rembourse(request.isRembourse())
                .notes(request.getNotes())
                .saisiPar(userId)
                .build();

        return depenseRepository.save(depense);
    }

    @Transactional
    public Depense modifier(Long id, DepenseRequest request) {
        Depense depense = findById(id);

        depense.setLibelle(request.getLibelle());
        depense.setCategorie(request.getCategorie());
        depense.setMontant(request.getMontant());
        depense.setDateDepense(request.getDateDepense());
        depense.setPayePar(request.getPayePar());
        depense.setReferenceJustificatif(request.getReferenceJustificatif());
        depense.setRembourse(request.isRembourse());
        depense.setNotes(request.getNotes());

        return depenseRepository.save(depense);
    }

    @Transactional
    public void marquerRembourse(Long id) {
        Depense depense = findById(id);
        depense.setRembourse(true);
        depenseRepository.save(depense);
    }

    @Transactional
    public void supprimer(Long id) {
        Depense depense = findById(id);
        depenseRepository.delete(depense);
    }

    /**
     * Enregistre le chemin du fichier justificatif après upload.
     * Retourne l'ancien chemin s'il existait (pour suppression physique par le caller).
     */
    @Transactional
    public String attacherJustificatif(Long id, String nomOriginal, String chemin, String typeMime) {
        Depense depense = findById(id);
        String ancienChemin = depense.getJustificatifChemin();
        depense.setJustificatifNomOriginal(nomOriginal);
        depense.setJustificatifChemin(chemin);
        depense.setJustificatifTypeMime(typeMime);
        depenseRepository.save(depense);
        return ancienChemin;
    }

    /**
     * Supprime la référence justificatif en base.
     * Retourne l'ancien chemin pour que le caller supprime le fichier physique.
     */
    @Transactional
    public String detacherJustificatif(Long id) {
        Depense depense = findById(id);
        String ancienChemin = depense.getJustificatifChemin();
        depense.setJustificatifNomOriginal(null);
        depense.setJustificatifChemin(null);
        depense.setJustificatifTypeMime(null);
        depenseRepository.save(depense);
        return ancienChemin;
    }

    public DepenseSummaryDto getSummary(Long activiteId) {
        Activite activite = activiteRepository.findById(activiteId)
                .orElseThrow(() -> new CoskasException(ExceptionCode.ACTIVITE_NOT_FOUND));

        BigDecimal totalDepenses = depenseRepository.sumMontantByActiviteId(activiteId);
        BigDecimal totalCollecte = cotisationRepository.sumMontantPayeByActivite(activiteId);

        // Répartition par catégorie
        List<Object[]> parCategorieRaw = depenseRepository.sumParCategorieByActivite(activiteId);
        Map<String, BigDecimal> parCategorie = new LinkedHashMap<>();
        for (Object[] row : parCategorieRaw) {
            parCategorie.put(row[0].toString(), (BigDecimal) row[1]);
        }

        return DepenseSummaryDto.builder()
                .activiteId(activiteId)
                .nomActivite(activite.getNom())
                .totalDepenses(totalDepenses)
                .totalCotisationsCollectees(totalCollecte)
                .solde(totalCollecte.subtract(totalDepenses))
                .parCategorie(parCategorie)
                .build();
    }

    private Long extraireUserId() {
        try {
            Jwt jwt = (Jwt) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            return jwt.getClaim("userId");
        } catch (Exception e) {
            return null;
        }
    }
}
