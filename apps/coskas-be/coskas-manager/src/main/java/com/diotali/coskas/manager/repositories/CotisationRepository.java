package com.diotali.coskas.manager.repositories;

import com.diotali.coskas.manager.entities.Cotisation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

public interface CotisationRepository extends JpaRepository<Cotisation, Long> {

    Page<Cotisation> findAllByMembreId(Long membreId, Pageable pageable);

    Page<Cotisation> findAllByActiviteId(Long activiteId, Pageable pageable);

    List<Cotisation> findAllByActiviteId(Long activiteId);

    boolean existsByMembreIdAndActiviteId(Long membreId, Long activiteId);

    // ── Rappels et retards ────────────────────────────────────────────────────

    @Query("SELECT c FROM Cotisation c WHERE c.statut IN ('EN_ATTENTE', 'PARTIELLE') " +
           "AND c.dateEcheance <= :dateLimit")
    List<Cotisation> findRetardsEtProches(@Param("dateLimit") LocalDate dateLimit);

    @Query("SELECT c FROM Cotisation c WHERE c.statut = 'EN_RETARD'")
    List<Cotisation> findAllEnRetard();

    @Query("SELECT c FROM Cotisation c WHERE c.statut = 'EN_RETARD' AND c.membre.section.id IN :sectionIds")
    List<Cotisation> findAllEnRetardInSections(@Param("sectionIds") Collection<Long> sectionIds);

    // ── Statistiques globales ─────────────────────────────────────────────────

    @Query("SELECT COUNT(c) FROM Cotisation c WHERE c.activite.id = :activiteId AND c.statut = 'PAYEE'")
    long countPayeesByActivite(@Param("activiteId") Long activiteId);

    @Query("SELECT COALESCE(SUM(c.montantPaye), 0) FROM Cotisation c WHERE c.activite.id = :activiteId")
    BigDecimal sumMontantPayeByActivite(@Param("activiteId") Long activiteId);

    // ── Statistiques scope-aware (par sections) ───────────────────────────────

    @Query("SELECT c FROM Cotisation c WHERE c.membre.section.id IN :sectionIds")
    List<Cotisation> findAllInSections(@Param("sectionIds") Collection<Long> sectionIds);

    // ── Statistiques filtrées par année ───────────────────────────────────────

    @Query("SELECT c FROM Cotisation c WHERE YEAR(c.activite.dateEvenement) = :annee")
    List<Cotisation> findAllByAnnee(@Param("annee") int annee);

    @Query("SELECT c FROM Cotisation c WHERE c.membre.section.id IN :sectionIds AND YEAR(c.activite.dateEvenement) = :annee")
    List<Cotisation> findAllInSectionsByAnnee(@Param("sectionIds") Collection<Long> sectionIds, @Param("annee") int annee);

    @Query("SELECT c FROM Cotisation c WHERE c.activite.id = :activiteId AND c.membre.section.id IN :sectionIds")
    List<Cotisation> findAllByActiviteIdInSections(@Param("activiteId") Long activiteId,
                                                    @Param("sectionIds") Collection<Long> sectionIds);

    // ── Pagination scope-aware ────────────────────────────────────────────────

    @Query("SELECT c FROM Cotisation c WHERE c.activite.id = :activiteId AND c.membre.section.id IN :sectionIds")
    Page<Cotisation> findPageByActiviteIdInSections(@Param("activiteId") Long activiteId,
                                                     @Param("sectionIds") Collection<Long> sectionIds,
                                                     Pageable pageable);

    @Query("SELECT c FROM Cotisation c WHERE c.membre.id = :membreId AND c.membre.section.id IN :sectionIds")
    Page<Cotisation> findPageByMembreIdInSections(@Param("membreId") Long membreId,
                                                   @Param("sectionIds") Collection<Long> sectionIds,
                                                   Pageable pageable);
}
