package com.diotali.coskas.notif.scheduler;

import com.diotali.coskas.core.enums.CanalNotification;
import com.diotali.coskas.notif.dtos.NotificationRequest;
import com.diotali.coskas.notif.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class CotisationReminderScheduler {

    private final NotificationService notificationService;

    // Rappel quotidien à 9h pour les cotisations en retard ou à échéance dans 3 jours
    @Scheduled(cron = "0 0 9 * * *")
    public void rappelCotisationsEnRetard() {
        log.info("Scheduler: envoi rappels cotisations en retard...");
        // Le CotisationService (dans coskas-manager) publie un événement Spring
        // que ce scheduler consomme via ApplicationEvent.
        // Ceci évite la dépendance circulaire entre les modules.
        // Voir: CotisationReminderEvent (coskas-core/events)
    }

    // Mise à jour quotidienne des statuts EN_RETARD
    @Scheduled(cron = "0 0 1 * * *")
    public void mettreAJourStatutsRetard() {
        log.info("Scheduler: mise à jour des statuts de cotisations...");
        // Déclenché par ApplicationEventPublisher
    }

    // Récapitulatif hebdomadaire pour le trésorier (lundi 9h)
    @Scheduled(cron = "0 0 9 * * MON")
    public void recapHebdomadaire() {
        log.info("Scheduler: envoi récap hebdo trésorier...");
    }

    public void envoyerRappel(String telephone, String nomMembre, String messageRappel) {
        NotificationRequest request = NotificationRequest.builder()
                .telephone(telephone)
                .nomMembre(nomMembre)
                .message(messageRappel)
                .canal(CanalNotification.SMS)
                .build();
        notificationService.envoyerMultiCanal(request, List.of(CanalNotification.SMS, CanalNotification.WHATSAPP));
    }
}
