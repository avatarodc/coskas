package com.diotali.coskas.users.dtos;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {

    @NotBlank
    private String telephone;

    @NotBlank
    private String password;
}
