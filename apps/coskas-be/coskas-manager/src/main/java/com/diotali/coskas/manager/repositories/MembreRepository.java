package com.diotali.coskas.manager.repositories;

import com.diotali.coskas.core.enums.StatutMembre;
import org.springframework.data.domain.Page;
import com.diotali.coskas.manager.entities.Membre;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface MembreRepository extends JpaRepository<Membre, Long> {

    Optional<Membre> findByTelephoneAndDeletedAtIsNull(String telephone);

    boolean existsByTelephoneAndDeletedAtIsNull(String telephone);

    boolean existsByIdAndSection_IdAndDeletedAtIsNull(Long id, Long sectionId);

    // ── Portée nationale (pas de filtre section) ──────────────────────────────

    @Query("SELECT m FROM Membre m WHERE m.deletedAt IS NULL AND " +
           "(LOWER(m.nom) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.prenom) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "m.telephone LIKE CONCAT('%', :search, '%'))")
    Page<Membre> findAllActiveWithSearch(@Param("search") String search, Pageable pageable);

    @Query("SELECT m FROM Membre m WHERE m.deletedAt IS NULL")
    Page<Membre> findAllActive(Pageable pageable);

    @Query("SELECT m FROM Membre m WHERE m.deletedAt IS NULL AND m.statut = 'ACTIF'")
    List<Membre> findAllActifs();

    @Query("SELECT m FROM Membre m WHERE m.deletedAt IS NULL AND m.statut = :statut")
    List<Membre> findAllByStatut(@Param("statut") StatutMembre statut);

    // ── Portée restreinte (filtre sur section_id IN :sectionIds) ─────────────

    @Query("SELECT m FROM Membre m WHERE m.deletedAt IS NULL AND m.section.id IN :sectionIds AND " +
           "(LOWER(m.nom) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.prenom) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "m.telephone LIKE CONCAT('%', :search, '%'))")
    Page<Membre> findAllActiveWithSearchInSections(@Param("search") String search,
                                                    @Param("sectionIds") Collection<Long> sectionIds,
                                                    Pageable pageable);

    @Query("SELECT m FROM Membre m WHERE m.deletedAt IS NULL AND m.section.id IN :sectionIds")
    Page<Membre> findAllActiveInSections(@Param("sectionIds") Collection<Long> sectionIds, Pageable pageable);

    @Query("SELECT m FROM Membre m WHERE m.deletedAt IS NULL AND m.statut = 'ACTIF' AND m.section.id IN :sectionIds")
    List<Membre> findAllActifsInSections(@Param("sectionIds") Collection<Long> sectionIds);

    @Query("SELECT m FROM Membre m WHERE m.deletedAt IS NULL AND m.statut = :statut AND m.section.id IN :sectionIds")
    List<Membre> findAllByStatutInSections(@Param("statut") StatutMembre statut,
                                           @Param("sectionIds") Collection<Long> sectionIds);

    // ── Avec filtre statut (paginé) ───────────────────────────────────────────

    @Query("SELECT m FROM Membre m WHERE m.deletedAt IS NULL AND m.statut = :statut")
    Page<Membre> findAllActiveByStatut(@Param("statut") StatutMembre statut, Pageable pageable);

    @Query("SELECT m FROM Membre m WHERE m.deletedAt IS NULL AND m.statut = :statut AND " +
           "(LOWER(m.nom) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.prenom) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "m.telephone LIKE CONCAT('%', :search, '%'))")
    Page<Membre> findAllActiveByStatutWithSearch(@Param("statut") StatutMembre statut,
                                                  @Param("search") String search,
                                                  Pageable pageable);

    @Query("SELECT m FROM Membre m WHERE m.deletedAt IS NULL AND m.statut = :statut AND m.section.id IN :sectionIds")
    Page<Membre> findAllActiveByStatutInSections(@Param("statut") StatutMembre statut,
                                                  @Param("sectionIds") Collection<Long> sectionIds,
                                                  Pageable pageable);

    @Query("SELECT m FROM Membre m WHERE m.deletedAt IS NULL AND m.statut = :statut AND m.section.id IN :sectionIds AND " +
           "(LOWER(m.nom) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(m.prenom) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "m.telephone LIKE CONCAT('%', :search, '%'))")
    Page<Membre> findAllActiveByStatutWithSearchInSections(@Param("statut") StatutMembre statut,
                                                            @Param("search") String search,
                                                            @Param("sectionIds") Collection<Long> sectionIds,
                                                            Pageable pageable);

    // ── Requêtes directes (par section / catégorie) ───────────────────────────

    @Query("SELECT m FROM Membre m WHERE m.deletedAt IS NULL AND m.section.id = :sectionId AND m.statut = 'ACTIF'")
    List<Membre> findAllActiveBySection(@Param("sectionId") Long sectionId);

    @Query("SELECT m FROM Membre m WHERE m.deletedAt IS NULL AND m.categorie.id = :categorieId AND m.statut = 'ACTIF'")
    List<Membre> findAllActiveByCategorie(@Param("categorieId") Long categorieId);
}
