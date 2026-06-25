package com.diotali.coskas.notif.service;

import com.diotali.coskas.core.enums.CanalNotification;
import com.diotali.coskas.notif.channels.NotificationChannel;
import com.diotali.coskas.notif.dtos.NotificationRequest;
import com.diotali.coskas.notif.dtos.NotificationResult;
import com.diotali.coskas.notif.entities.Notification;
import com.diotali.coskas.notif.repositories.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final List<NotificationChannel> channels;
    private final NotificationRepository notificationRepository;

    /**
     * Envoie une notification sur le canal spécifié et persiste le résultat en base.
     */
    @Async("notificationExecutor")
    public void envoyer(NotificationRequest request) {
        NotificationResult result = doSend(request);
        notificationRepository.save(buildLog(request, result));
    }

    /**
     * Envoie un lot de notifications dans UNE SEULE tâche asynchrone.
     * À préférer pour les envois en masse (génération de cotisations, rappels)
     * pour ne pas saturer la queue du pool (capacité = 100 tâches individuelles).
     * Tous les résultats sont persistés en un seul saveAll à la fin du lot.
     */
    @Async("notificationExecutor")
    public void envoyerEnBatch(List<NotificationRequest> requests) {
        if (requests == null || requests.isEmpty()) return;

        AtomicInteger succes  = new AtomicInteger(0);
        AtomicInteger echecs  = new AtomicInteger(0);
        List<Notification> logs = new ArrayList<>(requests.size());

        for (NotificationRequest req : requests) {
            NotificationResult result = doSend(req);
            logs.add(buildLog(req, result));
            if (result.isSucces()) succes.incrementAndGet();
            else                   echecs.incrementAndGet();
        }

        notificationRepository.saveAll(logs);
        log.info("Batch notifications terminé — {} succès, {} échecs sur {} | fournisseur: {}",
                succes.get(), echecs.get(), requests.size(),
                logs.isEmpty() ? "?" : logs.get(0).getFournisseur());
    }

    /**
     * Envoie la même notification sur plusieurs canaux (ex: SMS + WhatsApp).
     */
    @Async("notificationExecutor")
    public void envoyerMultiCanal(NotificationRequest request, List<CanalNotification> canaux) {
        List<Notification> logs = new ArrayList<>();
        for (CanalNotification canal : canaux) {
            NotificationRequest req = NotificationRequest.builder()
                    .membreId(request.getMembreId())
                    .telephone(request.getTelephone())
                    .email(request.getEmail())
                    .nomMembre(request.getNomMembre())
                    .message(request.getMessage())
                    .canal(canal)
                    .build();
            NotificationResult result = doSend(req);
            logs.add(buildLog(req, result));
        }
        notificationRepository.saveAll(logs);
    }

    // ── Méthodes internes ────────────────────────────────────────────────────

    private NotificationResult doSend(NotificationRequest request) {
        return channels.stream()
                .filter(c -> c.supports(request.getCanal()))
                .findFirst()
                .map(channel -> {
                    try {
                        return channel.send(request);
                    } catch (Exception e) {
                        log.error("Erreur canal {} pour {} : {}",
                                request.getCanal(), request.getTelephone(), e.getMessage());
                        return NotificationResult.echec("inconnu", e.getMessage());
                    }
                })
                .orElseGet(() -> {
                    log.warn("Aucun canal configuré pour : {}", request.getCanal());
                    return NotificationResult.echec("inconnu", "Canal non supporté : " + request.getCanal());
                });
    }

    private Notification buildLog(NotificationRequest req, NotificationResult result) {
        return Notification.builder()
                .membreId(req.getMembreId())
                .telephone(req.getTelephone())
                .email(req.getEmail())
                .nomMembre(req.getNomMembre())
                .canal(req.getCanal())
                .message(req.getMessage())
                .fournisseur(result.getFournisseur())
                .referenceExterne(result.getReferenceExterne())
                .statut(result.getStatut())
                .erreur(result.getErreur())
                .dateEnvoi(LocalDateTime.now())
                .build();
    }
}
