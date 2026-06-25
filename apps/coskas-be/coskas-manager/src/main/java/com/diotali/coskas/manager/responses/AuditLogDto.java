package com.diotali.coskas.manager.responses;

import com.diotali.coskas.manager.entities.AuditLog;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data @Builder
public class AuditLogDto {
    private Long id;
    private String action;
    private String entityType;
    private Long entityId;
    private String userTelephone;
    private String userRole;
    private String details;
    private LocalDateTime createdAt;

    public static AuditLogDto from(AuditLog a) {
        return AuditLogDto.builder()
                .id(a.getId()).action(a.getAction())
                .entityType(a.getEntityType()).entityId(a.getEntityId())
                .userTelephone(a.getUserTelephone()).userRole(a.getUserRole())
                .details(a.getDetails()).createdAt(a.getCreatedAt())
                .build();
    }
}
