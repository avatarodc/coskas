package com.diotali.coskas.manager.responses;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@Builder
public class MembreDto {
    private Long id;
    private String nom;
    private String prenom;
    private String telephone;
    private String email;
    private String adresse;
    private LocalDate dateAdhesion;
    private String statut;

    private Long sectionId;
    private String sectionCode;
    private String sectionNom;
    private String sectionType;

    private Long categorieId;
    private String categorieCode;
    private String categorieLibelle;
}
