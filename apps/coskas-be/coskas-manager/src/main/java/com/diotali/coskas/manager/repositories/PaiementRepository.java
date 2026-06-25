package com.diotali.coskas.manager.repositories;

import com.diotali.coskas.core.enums.ModePaiement;
import com.diotali.coskas.core.enums.StatutPaiement;
import com.diotali.coskas.manager.entities.Paiement;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PaiementRepository extends JpaRepository<Paiement, Long> {

    Optional<Paiement> findByReference(String reference);

    Optional<Paiement> findByReferenceExterne(String referenceExterne);

    boolean existsByReferenceExterne(String referenceExterne);

    List<Paiement> findAllByCotisationId(Long cotisationId);

    Page<Paiement> findAllByCotisationMembreId(Long membreId, Pageable pageable);

    @Query("SELECT p FROM Paiement p WHERE p.statut = 'SUCCES' ORDER BY p.datePaiement DESC")
    List<Paiement> findRecentsPaiements(Pageable pageable);

    @Query("SELECT p FROM Paiement p " +
           "WHERE (:activiteId IS NULL OR p.cotisation.activite.id = :activiteId) " +
           "AND (:mode IS NULL OR p.mode = :mode) " +
           "AND (:statut IS NULL OR p.statut = :statut) " +
           "ORDER BY p.createdAt DESC")
    Page<Paiement> findWithFilters(
            @Param("activiteId") Long activiteId,
            @Param("mode") ModePaiement mode,
            @Param("statut") StatutPaiement statut,
            Pageable pageable);
}
