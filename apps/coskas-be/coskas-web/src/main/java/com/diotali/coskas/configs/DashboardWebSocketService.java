package com.diotali.coskas.configs;

import com.diotali.coskas.core.events.PaiementSuccesEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardWebSocketService {

    private final SimpMessagingTemplate messagingTemplate;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onPaiement(PaiementSuccesEvent event) {
        notifierNouveauPaiement(event.membreNom(), event.montant(), event.activiteNom());
    }

    public void notifierNouveauPaiement(String membreNom, BigDecimal montant, String activiteNom) {
        try {
            messagingTemplate.convertAndSend("/topic/dashboard/paiements", Map.of(
                "type", "NOUVEAU_PAIEMENT",
                "membreNom", membreNom,
                "montant", montant,
                "activiteNom", activiteNom,
                "timestamp", LocalDateTime.now().toString()
            ));
        } catch (Exception e) {
            log.warn("WebSocket push failed: {}", e.getMessage());
        }
    }

    public void notifierStatsMises(Object stats) {
        try {
            messagingTemplate.convertAndSend("/topic/dashboard/stats", stats);
        } catch (Exception e) {
            log.warn("WebSocket push stats failed: {}", e.getMessage());
        }
    }
}
