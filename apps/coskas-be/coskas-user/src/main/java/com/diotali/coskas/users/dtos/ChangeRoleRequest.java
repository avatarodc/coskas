package com.diotali.coskas.users.dtos;

import com.diotali.coskas.core.enums.RoleUser;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ChangeRoleRequest {

    @NotNull(message = "Le rôle est obligatoire")
    private RoleUser role;

    private Long gestionSectionId;
}
