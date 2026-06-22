package com.diotali.coskas.controllers;

import com.diotali.coskas.core.commons.ResponseObject;
import com.diotali.coskas.users.dtos.LoginRequest;
import com.diotali.coskas.users.dtos.LoginResponse;
import com.diotali.coskas.users.services.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentification")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    @Operation(summary = "Connexion utilisateur")
    public ResponseEntity<ResponseObject<LoginResponse>> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(ResponseObject.ok("Connexion réussie.", authService.login(request)));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Renouveler l'access token via le refresh token")
    public ResponseEntity<ResponseObject<Map<String, String>>> refresh(@RequestBody Map<String, String> body) {
        String newAccessToken = authService.refresh(body.get("refreshToken"));
        return ResponseEntity.ok(ResponseObject.ok(Map.of("accessToken", newAccessToken)));
    }

    @PostMapping("/logout")
    @Operation(summary = "Déconnexion — révoque le refresh token")
    public ResponseEntity<ResponseObject<Void>> logout(@RequestBody Map<String, String> body) {
        authService.logout(body.get("refreshToken"));
        return ResponseEntity.ok(ResponseObject.ok(null));
    }
}
