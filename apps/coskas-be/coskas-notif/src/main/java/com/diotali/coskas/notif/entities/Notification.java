package com.diotali.coskas.notif.entities;

import com.diotali.coskas.core.enums.CanalNotification;
import com.diotali.coskas.core.enums.StatutNotification;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "notification",
       indexes = {
           @Index(name = "idx_notif_membre",  columnList = "membre_id"),
           @Index(name = "idx_notif_statut",  columnList = "statut"),
           @Index(name = "idx_notif_canal",   columnList = "canal"),
           @Index(name = "idx_notif_date",    columnList = "date_envoi")
       })
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Référence au membre — colonne simple, pas de JPA FK pour garder les modules découplés. */
    @Column(name = "membre_id")
    private Long membreId;

    private String telephone;
    private String email;

    @Column(name = "nom_membre")
    private String nomMembre;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private CanalNotification canal;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String message;

    /** Identifiant court du fournisseur ("simule", "africas-talking", "orange"…). */
    @Column(length = 50)
    private String fournisseur;

    /** ID de transaction retourné par le fournisseur réel (null si simulé ou échec). */
    @Column(name = "reference_externe", length = 255)
    private String referenceExterne;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatutNotification statut;

    /** Message d'erreur en cas d'échec. */
    @Column(columnDefinition = "TEXT")
    private String erreur;

    @Column(name = "date_envoi", nullable = false)
    private LocalDateTime dateEnvoi;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
