package com.diotali.coskas.manager.repositories;

import com.diotali.coskas.manager.entities.Quittance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface QuittanceRepository extends JpaRepository<Quittance, Long> {

    Optional<Quittance> findByReference(String reference);

    Optional<Quittance> findByPaiementId(Long paiementId);
}
