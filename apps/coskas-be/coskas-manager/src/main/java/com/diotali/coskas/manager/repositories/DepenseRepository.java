package com.diotali.coskas.manager.repositories;

import com.diotali.coskas.core.enums.CategorieDepense;
import com.diotali.coskas.manager.entities.Depense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.Collection;
import java.util.List;

public interface DepenseRepository extends JpaRepository<Depense, Long> {

    List<Depense> findAllByActiviteIdOrderByDateDepenseDesc(Long activiteId);

    List<Depense> findAllByActiviteIdAndCategorie(Long activiteId, CategorieDepense categorie);

    @Query("SELECT COALESCE(SUM(d.montant), 0) FROM Depense d WHERE d.activite.id = :activiteId")
    BigDecimal sumMontantByActiviteId(@Param("activiteId") Long activiteId);

    @Query("SELECT COALESCE(SUM(d.montant), 0) FROM Depense d")
    BigDecimal sumMontantTotal();

    @Query("SELECT COALESCE(SUM(d.montant), 0) FROM Depense d WHERE d.activite.cible = 'TOUS' OR (d.activite.cible = 'SECTION' AND d.activite.cibleId IN :sectionIds)")
    BigDecimal sumMontantInScope(@Param("sectionIds") Collection<Long> sectionIds);

    @Query("SELECT COALESCE(SUM(d.montant), 0) FROM Depense d WHERE YEAR(d.activite.dateEvenement) = :annee")
    BigDecimal sumMontantByAnnee(@Param("annee") int annee);

    @Query("SELECT COALESCE(SUM(d.montant), 0) FROM Depense d WHERE YEAR(d.activite.dateEvenement) = :annee AND (d.activite.cible = 'TOUS' OR (d.activite.cible = 'SECTION' AND d.activite.cibleId IN :sectionIds))")
    BigDecimal sumMontantInScopeByAnnee(@Param("annee") int annee, @Param("sectionIds") Collection<Long> sectionIds);

    @Query("SELECT d.categorie, COALESCE(SUM(d.montant), 0) FROM Depense d WHERE d.activite.id = :activiteId GROUP BY d.categorie")
    List<Object[]> sumParCategorieByActivite(@Param("activiteId") Long activiteId);

    boolean existsByActiviteId(Long activiteId);
}
