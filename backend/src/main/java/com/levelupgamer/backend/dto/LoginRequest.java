package com.levelupgamer.backend.dto;

import jakarta.validation.constraints.*;

//Json desde la vista "inicio de sesion"
public record LoginRequest(
        @NotBlank @Size(max = 100)
        @Pattern(regexp = "^[\\w.+-]+@(duoc\\.cl|profesor\\.duoc\\.cl|gmail\\.com)$",
                message = "Solo correos @duoc.cl, @profesor.duoc.cl o @gmail.com")
        String correo,
        @NotBlank @Size(min = 4, max = 10, message = "La contraseña debe tener entre 4 y 10 caracteres")
        String password
) {
}
