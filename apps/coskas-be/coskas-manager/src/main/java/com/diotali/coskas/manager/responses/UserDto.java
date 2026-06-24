package com.diotali.coskas.manager.responses;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class UserDto {
    private Long id;
    private String email;
    private String role;
    private boolean actif;
    private Long membreId;
    private String membreNom;
    private Long gestionSectionId;
    private String gestionSectionNom;
    private LocalDateTime createdAt;
}
