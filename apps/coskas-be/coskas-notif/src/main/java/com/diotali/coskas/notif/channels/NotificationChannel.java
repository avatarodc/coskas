package com.diotali.coskas.notif.channels;

import com.diotali.coskas.core.enums.CanalNotification;
import com.diotali.coskas.notif.dtos.NotificationRequest;
import com.diotali.coskas.notif.dtos.NotificationResult;

public interface NotificationChannel {

    NotificationResult send(NotificationRequest request);

    boolean supports(CanalNotification canal);
}
