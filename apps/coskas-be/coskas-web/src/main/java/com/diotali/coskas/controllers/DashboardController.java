package com.diotali.coskas.controllers;

import com.diotali.coskas.core.commons.ResponseObject;
import com.diotali.coskas.manager.dtos.ActiviteEnCoursDto;
import com.diotali.coskas.manager.dtos.ActiviteStatsDto;
import com.diotali.coskas.manager.dtos.DashboardStatsDto;
import com.diotali.coskas.manager.dtos.MauvaisPayeurDto;
import com.diotali.coskas.manager.dtos.PaiementRecentDto;
import com.diotali.coskas.manager.services.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'TRESORIER', 'SUPERVISEUR')")
@Tag(name = "Tableau de bord")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping
    @Operation(summary = "Statistiques globales pour une année donnée (défaut = année en cours)")
    public ResponseEntity<ResponseObject<DashboardStatsDto>> getStats(
            @RequestParam(required = false) Integer annee) {
        int targetAnnee = (annee != null) ? annee : LocalDate.now().getYear();
        return ResponseEntity.ok(ResponseObject.ok(dashboardService.getStats(targetAnnee)));
    }

    @GetMapping("/activite/{id}")
    @Operation(summary = "Statistiques d'une activité spécifique")
    public ResponseEntity<ResponseObject<ActiviteStatsDto>> getActiviteStats(@PathVariable Long id) {
        return ResponseEntity.ok(ResponseObject.ok(dashboardService.getActiviteStats(id)));
    }

    @GetMapping("/activites-en-cours")
    @Operation(summary = "Activités ouvertes ou planifiées avec leur progression de collecte")
    public ResponseEntity<ResponseObject<List<ActiviteEnCoursDto>>> getActivitesEnCours() {
        return ResponseEntity.ok(ResponseObject.ok(dashboardService.getActivitesEnCours()));
    }

    @GetMapping("/paiements-recents")
    @Operation(summary = "Derniers paiements enregistrés")
    public ResponseEntity<ResponseObject<List<PaiementRecentDto>>> getPaiementsRecents(
            @RequestParam(defaultValue = "8") int limit) {
        return ResponseEntity.ok(ResponseObject.ok(dashboardService.getPaiementsRecents(limit)));
    }

    @GetMapping("/mauvais-payeurs")
    @Operation(summary = "Liste des membres en retard de cotisation")
    public ResponseEntity<ResponseObject<List<MauvaisPayeurDto>>> getMauvaisPayeurs(
            @RequestParam(defaultValue = "0") int joursMinRetard) {
        return ResponseEntity.ok(ResponseObject.ok(dashboardService.getMauvaisPayeurs(joursMinRetard)));
    }
}
