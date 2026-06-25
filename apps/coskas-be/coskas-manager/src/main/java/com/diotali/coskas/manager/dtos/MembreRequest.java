package com.diotali.coskas.manager.dtos;

import com.diotali.coskas.core.enums.StatutMembre;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

@Data
public class MembreRequest {

    @NotBlank(message = "Le nom est obligatoire")
    @Size(max = 100, message = "Le nom ne peut dépasser 100 caractères")
    private String nom;

    @NotBlank(message = "Le prénom est obligatoire")
    @Size(max = 100, message = "Le prénom ne peut dépasser 100 caractères")
    private String prenom;

    @NotBlank(message = "Le téléphone est obligatoire")
    @Pattern(regexp = "^\\+?[0-9]{8,15}$", message = "Numéro de téléphone invalide")
    private String telephone;

    @Email(message = "Format email invalide")
    @Size(max = 150, message = "L'email ne peut dépasser 150 caractères")
    private String email;

    @Size(max = 250, message = "L'adresse ne peut dépasser 250 caractères")
    private String adresse;

    private LocalDate dateAdhesion;

    private Long categorieId;

    @NotNull(message = "La section est obligatoire")
    private Long sectionId;

    private StatutMembre statut = StatutMembre.ACTIF;
}
