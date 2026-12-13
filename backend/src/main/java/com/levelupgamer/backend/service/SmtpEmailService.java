package com.levelupgamer.backend.service;

import com.levelupgamer.backend.dto.BoletaResponse;
import com.levelupgamer.backend.model.Usuario;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

// Solo se crea si app.mail.modo=smtp. Envía correos reales por el servidor SMTP configurado.
@Slf4j
@Service
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.mail.modo", havingValue = "smtp")
public class SmtpEmailService implements EmailService {

    private final JavaMailSender mailSender;
    private final PlantillasCorreo plantillas;

    @Value("${app.mail.remitente}")
    private String remitente;

    // @Async: se ejecuta en otro hilo, sin hacer esperar al cliente.
    @Async
    @Override
    public void enviarBienvenida(Usuario usuario) {
        enviar(usuario.getCorreo(), plantillas.bienvenida(usuario));
    }

    @Async
    @Override
    public void enviarConfirmacionOrden(BoletaResponse boleta) {
        enviar(boleta.correoCliente(), plantillas.confirmacionOrden(boleta));
    }

    private void enviar(String para, PlantillasCorreo.Mensaje m) {
        try {
            SimpleMailMessage mensaje = new SimpleMailMessage();
            mensaje.setFrom(remitente);
            mensaje.setTo(para);
            mensaje.setSubject(m.asunto());
            mensaje.setText(m.cuerpo());
            mailSender.send(mensaje);
            log.info("Correo enviado a {}: {}", para, m.asunto());
        } catch (Exception e) {
            // Un fallo del correo nunca debe romper el registro ni la compra:
            // solo se deja registrado en la consola.
            log.error("No se pudo enviar el correo a {}: {}", para, e.getMessage());
        }
    }
}