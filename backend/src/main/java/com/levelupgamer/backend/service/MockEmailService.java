package com.levelupgamer.backend.service;

import com.levelupgamer.backend.dto.BoletaResponse;
import com.levelupgamer.backend.dto.CorreoSimulado;
import com.levelupgamer.backend.model.Usuario;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentLinkedDeque;

// Solo se crea si app.mail.modo=mock (o si la propiedad no existe).
@Slf4j
@Service
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.mail.modo", havingValue = "mock", matchIfMissing = true)
public class MockEmailService implements EmailService {

    private static final int MAXIMO = 50;
    private final ConcurrentLinkedDeque<CorreoSimulado> bandeja = new ConcurrentLinkedDeque<>();
    private final PlantillasCorreo plantillas;

    @Override
    public void enviarBienvenida(Usuario usuario) {
        registrar(usuario.getCorreo(), plantillas.bienvenida(usuario));
    }

    @Override
    public void enviarConfirmacionOrden(BoletaResponse boleta) {
        registrar(boleta.correoCliente(), plantillas.confirmacionOrden(boleta));
    }

    @Override
    public List<CorreoSimulado> correosEnviados() {
        return new ArrayList<>(bandeja);
    }

    // "Envía" el correo: lo imprime en la consola y lo guarda en la bandeja.
    private void registrar(String para, PlantillasCorreo.Mensaje m) {
        bandeja.addFirst(new CorreoSimulado(LocalDateTime.now(), para, m.asunto(), m.cuerpo()));
        while (bandeja.size() > MAXIMO) {
            bandeja.removeLast();
        }
        log.info("\n===== CORREO SIMULADO =====\nPara: {}\nAsunto: {}\n\n{}\n===========================",
                para, m.asunto(), m.cuerpo());
    }
}