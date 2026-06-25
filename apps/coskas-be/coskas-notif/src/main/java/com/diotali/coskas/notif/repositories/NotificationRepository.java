package com.diotali.coskas.notif.repositories;

import com.diotali.coskas.core.enums.CanalNotification;
import com.diotali.coskas.core.enums.StatutNotification;
import com.diotali.coskas.notif.entities.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByMembreIdOrderByDateEnvoiDesc(Long membreId);

    List<Notification> findByStatutAndCanal(StatutNotification statut, CanalNotification canal);

    long countByMembreIdAndStatut(Long membreId, StatutNotification statut);
}
