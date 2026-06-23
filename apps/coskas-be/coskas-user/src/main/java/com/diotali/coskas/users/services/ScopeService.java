package com.diotali.coskas.users.services;

import com.diotali.coskas.users.entities.Section;
import com.diotali.coskas.users.repositories.SectionRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * Résout les sections accessibles pour un utilisateur selon sa portée.
 *
 * Règle métier :
 *   - gestionSectionId = null  →  portée nationale, retourne null (= pas de filtre)
 *   - gestionSectionId = X     →  section X + tous ses enfants et petits-enfants
 *
 * Exemple :
 *   NATIONALE (1)
 *    ├── REGIONALE Dakar (2)
 *    │    ├── LOCALE Dakar-Nord (4)
 *    │    └── LOCALE Dakar-Sud  (5)
 *    └── REGIONALE Thiès (3)
 *         └── LOCALE Tivaouane (6)
 *
 *   Un trésorier avec gestionSectionId=2 (Dakar) voit : {2, 4, 5}
 *   Un trésorier avec gestionSectionId=4 (Dakar-Nord) voit : {4}
 *   Un trésorier avec gestionSectionId=null voit : tout
 */
@Service
@RequiredArgsConstructor
public class ScopeService {

    private static final Logger log = LoggerFactory.getLogger(ScopeService.class);

    private final SectionRepository sectionRepository;

    /**
     * @return null si portée nationale, sinon Set des IDs de sections accessibles.
     */
    public Set<Long> resoudreSectionsAccessibles(Long gestionSectionId) {
        if (gestionSectionId == null) {
            log.info("[SCOPE-DEBUG] resoudreSectionsAccessibles(null) => portée nationale (pas de filtre)");
            return null;
        }
        List<Section> toutes = sectionRepository.findAll();
        Set<Long> resultat = new LinkedHashSet<>();
        collecterDescendants(gestionSectionId, toutes, resultat);
        log.info("[SCOPE-DEBUG] resoudreSectionsAccessibles({}) => sections accessibles = {}", gestionSectionId, resultat);
        return resultat;
    }

    private void collecterDescendants(Long sectionId, List<Section> toutes, Set<Long> resultat) {
        resultat.add(sectionId);
        toutes.stream()
                .filter(s -> s.getParent() != null && s.getParent().getId().equals(sectionId))
                .forEach(enfant -> collecterDescendants(enfant.getId(), toutes, resultat));
    }
}
