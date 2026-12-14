package com.levelupgamer.backend.dto;

import jakarta.validation.constraints.NotBlank;

//Json que se envia tras el boton de google
public record GoogleLoginRequest(
        @NotBlank String idToken
) {}