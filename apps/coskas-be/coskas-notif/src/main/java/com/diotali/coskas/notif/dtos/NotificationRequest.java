package com.diotali.coskas.notif.dtos;

import com.diotali.coskas.core.enums.CanalNotification;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class NotificationRequest {
    private Long membreId;
    private String telephone;
    private String email;
    private String nomMembre;
    private String message;
    private CanalNotification canal;
}
