package com.diotali.coskas.users.services;

import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.users.dtos.CategorieMembreRequest;
import com.diotali.coskas.users.entities.CategorieMembre;
import com.diotali.coskas.users.repositories.CategorieMembreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategorieMembreService {

    private final CategorieMembreRepository categorieRepository;

    public List<CategorieMembre> findAllActives() {
        return categorieRepository.findAllByActifTrueOrderByOrdreAffichageAsc();
    }

    public List<CategorieMembre> findAll() {
        return categorieRepository.findAll();
    }

    public CategorieMembre findById(Long id) {
        return categorieRepository.findById(id)
                .orElseThrow(() -> new CoskasException(ExceptionCode.CATEGORIE_NOT_FOUND));
    }

    @Transactional
    public CategorieMembre create(CategorieMembreRequest request) {
        CategorieMembre categorie = CategorieMembre.builder()
                .code(request.getCode().toUpperCase().trim())
                .libelle(request.getLibelle())
                .description(request.getDescription())
                .ordreAffichage(request.getOrdreAffichage())
                .actif(true)
                .build();
        return categorieRepository.save(categorie);
    }

    @Transactional
    public CategorieMembre update(Long id, CategorieMembreRequest request) {
        CategorieMembre categorie = findById(id);
        categorie.setLibelle(request.getLibelle());
        categorie.setDescription(request.getDescription());
        categorie.setOrdreAffichage(request.getOrdreAffichage());
        return categorieRepository.save(categorie);
    }

    @Transactional
    public CategorieMembre toggleActif(Long id) {
        CategorieMembre categorie = findById(id);
        categorie.setActif(!categorie.isActif());
        return categorieRepository.save(categorie);
    }
}
