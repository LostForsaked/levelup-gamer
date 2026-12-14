package com.levelupgamer.backend.dto;


public record IniciarPagoResponse(
        Long idBoleta,
        String url,
        String token
) {
}
