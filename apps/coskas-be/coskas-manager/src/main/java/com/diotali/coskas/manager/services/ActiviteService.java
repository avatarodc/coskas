package com.diotali.coskas.manager.services;

import com.diotali.coskas.core.enums.StatutActivite;
import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.manager.dtos.ActiviteRequest;
import com.diotali.coskas.manager.entities.Activite;
import com.diotali.coskas.manager.entities.TypeActivite;
import com.diotali.coskas.manager.repositories.ActiviteRepository;
import com.diotali.coskas.manager.repositories.TypeActiviteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;

@Service
@RequiredArgsConstructor
public class ActiviteService {

    private final ActiviteRepository activiteRepository;
    private final TypeActiviteRepository typeActiviteRepository;
    private final AuditService auditService;

    /**
     * @param scopeSections null = portée nationale (tout voir), sinon IDs des sections accessibles.
     */
    public Page<Activite> findAll(Pageable pageable, Collection<Long> scopeSections) {
        if (scopeSections == null) {
            return activiteRepository.findAll(pageable);
        }
        return activiteRepository.findAllInScope(scopeSections, pageable);
    }

    public Activite findById(Long id) {
        return activiteRepository.findById(id)
                .orElseThrow(() -> new CoskasException(ExceptionCode.ACTIVITE_NOT_FOUND));
    }

    @Transactional
    public Activite create(ActiviteRequest request, Long createdBySectionId) {
        TypeActivite typeActivite = typeActiviteRepository.findById(request.getTypeActiviteId())
                .orElseThrow(() -> new CoskasException(ExceptionCode.TYPE_ACTIVITE_NOT_FOUND));

        Activite activite = Activite.builder()
                .nom(request.getNom())
                .description(request.getDescription())
                .dateEvenement(request.getDateEvenement())
                .typeActivite(typeActivite)
                .montantDefaut(request.getMontantDefaut())
                .typeCotisation(request.getTypeCotisation())
                .cible(request.getCible())
                .cibleId(request.getCibleId())
                .statut(StatutActivite.PLANIFIEE)
                .createdBySectionId(createdBySectionId)
                .build();

        Activite saved = activiteRepository.save(activite);
        auditService.log("ACTIVITE_CREEE", "Activite", saved.getId(), saved.getNom());
        return saved;
    }

    @Transactional
    public Activite update(Long id, ActiviteRequest request) {
        Activite activite = findById(id);
        if (activite.getStatut() != StatutActivite.PLANIFIEE) {
            throw new CoskasException("Seules les activités planifiées peuvent être modifiées.");
        }
        TypeActivite typeActivite = typeActiviteRepository.findById(request.getTypeActiviteId())
                .orElseThrow(() -> new CoskasException(ExceptionCode.TYPE_ACTIVITE_NOT_FOUND));
        activite.setNom(request.getNom());
        activite.setDescription(request.getDescription());
        activite.setDateEvenement(request.getDateEvenement());
        activite.setTypeActivite(typeActivite);
        activite.setMontantDefaut(request.getMontantDefaut());
        activite.setTypeCotisation(request.getTypeCotisation());
        activite.setCible(request.getCible());
        activite.setCibleId(request.getCibleId());
        return activiteRepository.save(activite);
    }

    @Transactional
    public Activite ouvrir(Long id) {
        Activite activite = findById(id);
        if (activite.getStatut() != StatutActivite.PLANIFIEE) {
            throw new CoskasException("Seules les activités planifiées peuvent être ouvertes.");
        }
        activite.setStatut(StatutActivite.OUVERTE);
        Activite saved = activiteRepository.save(activite);
        auditService.log("ACTIVITE_OUVERTE", "Activite", saved.getId(), saved.getNom());
        return saved;
    }

    @Transactional
    public Activite cloturer(Long id) {
        Activite activite = findById(id);
        if (activite.getStatut() != StatutActivite.OUVERTE) {
            throw new CoskasException("Seules les activités ouvertes peuvent être clôturées.");
        }
        activite.setStatut(StatutActivite.CLOTUREE);
        Activite saved = activiteRepository.save(activite);
        auditService.log("ACTIVITE_CLOTUREE", "Activite", saved.getId(), saved.getNom());
        return saved;
    }
}
