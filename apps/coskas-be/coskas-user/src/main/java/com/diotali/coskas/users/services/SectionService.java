package com.diotali.coskas.users.services;

import com.diotali.coskas.core.exceptions.CoskasException;
import com.diotali.coskas.core.exceptions.ExceptionCode;
import com.diotali.coskas.users.dtos.SectionRequest;
import com.diotali.coskas.users.entities.Section;
import com.diotali.coskas.users.repositories.SectionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SectionService {

    private final SectionRepository sectionRepository;

    public List<Section> findAllActives() {
        return sectionRepository.findAllByActifTrue();
    }

    public List<Section> findAll() {
        return sectionRepository.findAll();
    }

    public Section findById(Long id) {
        return sectionRepository.findById(id)
                .orElseThrow(() -> new CoskasException(ExceptionCode.SECTION_NOT_FOUND));
    }

    @Transactional
    public Section create(SectionRequest request) {
        Section parent = null;
        if (request.getParentId() != null) {
            parent = findById(request.getParentId());
        }
        Section section = Section.builder()
                .code(request.getCode().toUpperCase().trim())
                .nom(request.getNom())
                .region(request.getRegion())
                .type(request.getType())
                .parent(parent)
                .actif(true)
                .build();
        return sectionRepository.save(section);
    }

    @Transactional
    public Section update(Long id, SectionRequest request) {
        Section section = findById(id);
        Section parent = null;
        if (request.getParentId() != null) {
            parent = findById(request.getParentId());
        }
        section.setNom(request.getNom());
        section.setRegion(request.getRegion());
        section.setType(request.getType());
        section.setParent(parent);
        return sectionRepository.save(section);
    }

    @Transactional
    public Section toggleActif(Long id) {
        Section section = findById(id);
        section.setActif(!section.isActif());
        return sectionRepository.save(section);
    }
}
