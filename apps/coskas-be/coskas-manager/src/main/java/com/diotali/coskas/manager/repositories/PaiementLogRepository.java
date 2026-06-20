package com.diotali.coskas.manager.repositories;

import com.diotali.coskas.manager.entities.PaiementLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaiementLogRepository extends JpaRepository<PaiementLog, Long> {
}
