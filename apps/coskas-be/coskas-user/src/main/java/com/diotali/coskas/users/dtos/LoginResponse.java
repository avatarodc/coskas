package com.diotali.coskas.users.dtos;

import lombok.Builder;

@Builder
public record LoginResponse(
        String accessToken,
        String refreshToken,
        String role,
        String telephone,
        String email,
        Long userId,
        Long membreId,
        Long sectionId,
        boolean mustChangePassword
) {
}
