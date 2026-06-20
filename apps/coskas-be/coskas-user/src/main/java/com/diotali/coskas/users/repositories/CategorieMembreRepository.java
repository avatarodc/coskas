package com.diotali.coskas.users.repositories;

import com.diotali.coskas.users.entities.CategorieMembre;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CategorieMembreRepository extends JpaRepository<CategorieMembre, Long> {

    List<CategorieMembre> findAllByActifTrueOrderByOrdreAffichageAsc();
}
