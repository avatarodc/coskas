package com.diotali.coskas.users.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "categories_membre")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategorieMembre {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 30)
    private String code;

    @Column(nullable = false)
    private String libelle;

    private String description;

    @Column(name = "ordre_affichage")
    @Builder.Default
    private Integer ordreAffichage = 0;

    @Column(nullable = false)
    @Builder.Default
    private boolean actif = true;
}
