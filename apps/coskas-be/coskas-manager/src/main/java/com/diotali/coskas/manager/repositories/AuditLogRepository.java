package com.diotali.coskas.manager.repositories;

import com.diotali.coskas.manager.entities.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    Page<AuditLog> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<AuditLog> findByEntityTypeAndEntityIdOrderByCreatedAtDesc(String entityType, Long entityId, Pageable pageable);
    Page<AuditLog> findByUserTelephoneOrderByCreatedAtDesc(String telephone, Pageable pageable);
    @Query("SELECT a FROM AuditLog a WHERE (:entityType IS NULL OR a.entityType = :entityType) AND (:userTelephone IS NULL OR a.userTelephone = :userTelephone) ORDER BY a.createdAt DESC")
    Page<AuditLog> findWithFilters(@Param("entityType") String entityType, @Param("userTelephone") String userTelephone, Pageable pageable);
}
