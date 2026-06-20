package com.diotali.coskas.manager.repositories;

import com.diotali.coskas.manager.entities.TypeActivite;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TypeActiviteRepository extends JpaRepository<TypeActivite, Long> {

    List<TypeActivite> findAllByActifTrue();
}
