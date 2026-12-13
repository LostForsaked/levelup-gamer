package com.levelupgamer.backend.dto;

import java.time.LocalDateTime;

public record CorreoSimulado(
        LocalDateTime fecha,
        String para,
        String asunto,
        String cuerpo
) {
}
