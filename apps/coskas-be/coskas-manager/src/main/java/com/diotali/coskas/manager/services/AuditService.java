package com.diotali.coskas.manager.services;

import com.diotali.coskas.manager.entities.AuditLog;
import com.diotali.coskas.manager.repositories.AuditLogRepository;
import com.diotali.coskas.users.utils.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    @Async("notificationExecutor")
    public void log(String action, String entityType, Long entityId, String details) {
        try {
            String telephone = null;
            String role = null;
            try {
                telephone = SecurityUtils.getJwt().getSubject();
                role = SecurityUtils.getRole();
            } catch (Exception ignored) {}

            auditLogRepository.save(AuditLog.builder()
                    .action(action)
                    .entityType(entityType)
                    .entityId(entityId)
                    .userTelephone(telephone)
                    .userRole(role)
                    .details(details)
                    .build());
        } catch (Exception e) {
            log.error("Audit log failed: {}", e.getMessage());
        }
    }

    public Page<AuditLog> findAll(int page, int size, String entityType, String userTelephone) {
        return auditLogRepository.findWithFilters(
                entityType != null && !entityType.isBlank() ? entityType : null,
                userTelephone != null && !userTelephone.isBlank() ? userTelephone : null,
                PageRequest.of(page, size));
    }

    public Page<AuditLog> findByEntity(String entityType, Long entityId, int page, int size) {
        return auditLogRepository.findByEntityTypeAndEntityIdOrderByCreatedAtDesc(
                entityType, entityId, PageRequest.of(page, size));
    }
}
