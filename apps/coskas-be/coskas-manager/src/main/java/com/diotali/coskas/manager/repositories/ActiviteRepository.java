package com.diotali.coskas.manager.repositories;

import com.diotali.coskas.core.enums.StatutActivite;
import com.diotali.coskas.manager.entities.Activite;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Set;

public interface ActiviteRepository extends JpaRepository<Activite, Long> {

    Page<Activite> findAllByStatut(StatutActivite statut, Pageable pageable);

    Page<Activite> findAll(Pageable pageable);

    /**
     * Scope-aware : un utilisateur scopé voit :
     *   - toutes les activités nationales (TOUS) — il y participe, ses cotisations seront filtrées à sa section
     *   - les activités SECTION qui ciblent une de ses sections accessibles
     * Il ne voit PAS les activités SECTION d'autres sections.
     */
    @Query("SELECT a FROM Activite a WHERE a.cible = 'TOUS' OR (a.cible = 'SECTION' AND a.cibleId IN :sectionIds)")
    Page<Activite> findAllInScope(@Param("sectionIds") Collection<Long> sectionIds, Pageable pageable);

    @Query("SELECT COUNT(a) FROM Activite a WHERE a.cible = 'TOUS' OR (a.cible = 'SECTION' AND a.cibleId IN :sectionIds)")
    long countInScope(@Param("sectionIds") Collection<Long> sectionIds);

    @Query("SELECT COUNT(a) FROM Activite a WHERE YEAR(a.dateEvenement) = :annee")
    long countByAnnee(@Param("annee") int annee);

    @Query("SELECT COUNT(a) FROM Activite a WHERE YEAR(a.dateEvenement) = :annee AND (a.cible = 'TOUS' OR (a.cible = 'SECTION' AND a.cibleId IN :sectionIds))")
    long countInScopeByAnnee(@Param("annee") int annee, @Param("sectionIds") Collection<Long> sectionIds);

    @Query("SELECT a FROM Activite a WHERE a.statut IN ('OUVERTE','PLANIFIEE') ORDER BY a.dateEvenement ASC")
    List<Activite> findActivitesEnCours();

    @Query("SELECT a FROM Activite a WHERE a.statut IN ('OUVERTE','PLANIFIEE') AND (a.cible = 'TOUS' OR (a.cible = 'SECTION' AND a.cibleId IN :sectionIds)) ORDER BY a.dateEvenement ASC")
    List<Activite> findActivitesEnCoursInScope(@Param("sectionIds") Collection<Long> sectionIds);
}
