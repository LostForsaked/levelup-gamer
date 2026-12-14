package com.levelupgamer.backend.controller;

import com.levelupgamer.backend.dto.GoogleLoginRequest;
import com.levelupgamer.backend.dto.LoginRequest;
import com.levelupgamer.backend.dto.LoginResponse;
import com.levelupgamer.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class    AuthController {

    private final AuthService authService;

    // inicia sesion y devuelve el token, guarda el token y redirige segun rol

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request){
        return authService.login(request);
    }

    // inicio de sesion con google
    @PostMapping("/google")
    public LoginResponse loginGoogle(@Valid @RequestBody GoogleLoginRequest request) {
        return authService.loginConGoogle(request.idToken());
    }
}

