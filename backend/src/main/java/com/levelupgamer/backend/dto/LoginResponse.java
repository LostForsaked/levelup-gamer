package com.levelupgamer.backend.dto;

//se guarda el token y se usa .tipoUsuario para saber qué menu mostrar
public record LoginResponse(
        String token,
        String tipo,
        UsuarioResponse usuario
) {
}
