package com.diotali.coskas.manager.services;

import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.manager.dtos.TypeActiviteRequest;
import com.diotali.coskas.manager.entities.TypeActivite;
import com.diotali.coskas.manager.repositories.TypeActiviteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TypeActiviteService {

    private final TypeActiviteRepository typeActiviteRepository;

    public List<TypeActivite> findAllActifs() {
        return typeActiviteRepository.findAllByActifTrue();
    }

    public List<TypeActivite> findAll() {
        return typeActiviteRepository.findAll();
    }

    public TypeActivite findById(Long id) {
        return typeActiviteRepository.findById(id)
                .orElseThrow(() -> new CoskasException(ExceptionCode.TYPE_ACTIVITE_NOT_FOUND));
    }

    @Transactional
    public TypeActivite create(TypeActiviteRequest request) {
        TypeActivite type = TypeActivite.builder()
                .code(request.getCode().toUpperCase().trim())
                .libelle(request.getLibelle())
                .description(request.getDescription())
                .typeCotisationDefaut(request.getTypeCotisationDefaut())
                .montantDefaut(request.getMontantDefaut())
                .actif(true)
                .build();
        return typeActiviteRepository.save(type);
    }

    @Transactional
    public TypeActivite update(Long id, TypeActiviteRequest request) {
        TypeActivite type = findById(id);
        type.setLibelle(request.getLibelle());
        type.setDescription(request.getDescription());
        type.setTypeCotisationDefaut(request.getTypeCotisationDefaut());
        type.setMontantDefaut(request.getMontantDefaut());
        return typeActiviteRepository.save(type);
    }

    @Transactional
    public TypeActivite toggleActif(Long id) {
        TypeActivite type = findById(id);
        type.setActif(!type.isActif());
        return typeActiviteRepository.save(type);
    }
}
