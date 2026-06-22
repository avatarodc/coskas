package com.diotali.coskas.schedulers;

import com.diotali.coskas.users.services.SessionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class SessionCleanupScheduler {

    private final SessionService sessionService;

    /** Tous les jours à 3h du matin : supprime les tokens expirés et révoqués. */
    @Scheduled(cron = "0 0 3 * * *")
    public void nettoyerTokensExpires() {
        log.info("Nettoyage des sessions expirées...");
        sessionService.nettoyerSessionsExpires();
        log.info("Nettoyage terminé.");
    }
}
