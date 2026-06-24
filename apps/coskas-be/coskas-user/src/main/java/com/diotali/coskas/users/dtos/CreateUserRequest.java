package com.diotali.coskas.users.dtos;

import com.diotali.coskas.core.enums.RoleUser;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateUserRequest {

    /** Numéro de téléphone — identifiant de connexion unique. */
    @NotBlank(message = "Le téléphone est obligatoire")
    private String telephone;

    /** Email optionnel — pour notifications par email uniquement. */
    @Email(message = "Email invalide")
    private String email;

    @NotNull(message = "Le rôle est obligatoire")
    private RoleUser role;

    private Long membreId;

    private Long gestionSectionId;
}
