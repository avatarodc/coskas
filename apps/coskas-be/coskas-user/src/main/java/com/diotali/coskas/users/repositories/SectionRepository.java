package com.diotali.coskas.users.repositories;

import com.diotali.coskas.users.entities.Section;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SectionRepository extends JpaRepository<Section, Long> {

    List<Section> findAllByActifTrue();

    List<Section> findAllByTypeAndActifTrue(Section.TypeSection type);
}
