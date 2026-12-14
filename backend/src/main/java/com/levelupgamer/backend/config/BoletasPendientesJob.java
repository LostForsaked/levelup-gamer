package com.levelupgamer.backend.config;

import com.levelupgamer.backend.repository.BoletaRepository;
import com.levelupgamer.backend.service.BoletaService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

// Si un cliente cierra la ventana de Webpay, su boleta queda PENDIENTE con el stock reservado.
// Esta tarea revisa cada cierto tiempo y expira las que llevan demasiado esperando,
// devolviendo el stock para que otros clientes puedan comprarlo.
@Slf4j
@Component
@RequiredArgsConstructor
public class BoletasPendientesJob {

    private final BoletaRepository boletaRepository;
    private final BoletaService boletaService;

    @Value("${app.pagos.expiracion-minutos}")
    private long expiracionMinutos;

    @Scheduled(fixedDelayString = "${app.pagos.revision-ms}")
    public void expirarPendientes() {
        LocalDateTime limite = LocalDateTime.now().minusMinutes(expiracionMinutos);
        boletaRepository.findByEstadoAndFechaBefore("PENDIENTE", limite).forEach(b -> {
            boletaService.marcarFallida(b.getId(), "EXPIRADA");
            log.info("Boleta {} expirada por falta de pago", b.getId());
        });
    }
}