package com.levelupgamer.backend.service;

import cl.transbank.webpay.webpayplus.WebpayPlus;
import com.levelupgamer.backend.dto.BoletaRequest;
import com.levelupgamer.backend.dto.BoletaResponse;
import com.levelupgamer.backend.dto.IniciarPagoResponse;
import com.levelupgamer.backend.exception.RecursoNoEncontradoException;
import com.levelupgamer.backend.exception.ReglaNegocioException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Slf4j
@Service
@RequiredArgsConstructor
public class PagoWebpayService {

    private final BoletaService boletaService;
    private final EmailService emailService;
    private final WebpayPlus.Transaction transaction;

    @Value("${app.backend.url}")
    private String backendUrl;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    // crea la boleta PENDIENTE (con stock reservado) y la transacción en Webpay.
    public IniciarPagoResponse iniciar(BoletaRequest request, String correoAutenticado) {
        // Valida stock y precios, reserva el stock y crea la boleta PENDIENTE.
        BoletaResponse boleta = boletaService.crear(request, correoAutenticado);
        String ordenCompra = "BOL-" + boleta.id();
        try {
            // Webpay recibe: orden de compra, id de sesión, monto en pesos y la URL de retorno.
            var respuesta = transaction.create(
                    ordenCompra,
                    "SES-" + boleta.id(),
                    boleta.total().doubleValue(),
                    backendUrl + "/api/v1/pagos/webpay/retorno");

            boletaService.registrarToken(boleta.id(), respuesta.getToken(), ordenCompra);
            return new IniciarPagoResponse(boleta.id(), respuesta.getUrl(), respuesta.getToken());
        } catch (Exception e) {
            // Si Transbank no responde, se libera el stock reservado y se avisa al cliente.
            log.error("No se pudo crear la transacción Webpay de la boleta {}: {}", boleta.id(), e.getMessage());
            boletaService.marcarFallida(boleta.id(), "RECHAZADA");
            throw new ReglaNegocioException("No se pudo iniciar el pago con Webpay. Intente nuevamente");
        }
    }

    // Webpay devolvió al cliente. Según los parámetros, se confirma o se cancela.
    // Devuelve la URL del frontend a la que hay que redirigir al cliente.
    public String procesarRetorno(String tokenWs, String tbkToken, String tbkOrdenCompra) {
        try {
            // Caso normal: el cliente completó el formulario de pago.
            if (tokenWs != null && !tokenWs.isBlank()) {
                return confirmarPago(tokenWs);
            }
            // El cliente pulsó "anular compra" en Webpay: llega TBK_TOKEN.
            if (tbkToken != null && !tbkToken.isBlank()) {
                BoletaResponse boleta = boletaService.obtenerPorToken(tbkToken);
                boletaService.marcarFallida(boleta.id(), "RECHAZADA");
                return destinoFallo(tbkToken, "cancelado");
            }
            // El cliente se demoró demasiado en Webpay: solo llega la orden de compra.
            // La boleta queda PENDIENTE y la tarea programada la expira y devuelve el stock.
            if (tbkOrdenCompra != null && !tbkOrdenCompra.isBlank()) {
                return destinoFallo(null, "tiempo-agotado");
            }
        } catch (RecursoNoEncontradoException e) {
            log.warn("Retorno de Webpay con un token desconocido");
        }
        return destinoFallo(null, "invalido");
    }

    // Confirma el pago con Transbank y actualiza la boleta.
    private String confirmarPago(String token) {
        BoletaResponse boleta = boletaService.obtenerPorToken(token);

        // Si el cliente recarga la página de retorno, no se confirma dos veces:
        // se redirige según el estado que ya tiene la boleta.
        if (!"PENDIENTE".equals(boleta.estado())) {
            return "PAGADA".equals(boleta.estado()) ? destinoExito(token) : destinoFallo(token, "rechazado");
        }

        try {
            var resultado = transaction.commit(token);

            // Aprobado = estado AUTHORIZED, código de respuesta 0 y monto igual al de la boleta.
            boolean aprobado = "AUTHORIZED".equals(resultado.getStatus())
                    && resultado.getResponseCode() == 0
                    && boleta.total().compareTo(BigDecimal.valueOf(resultado.getAmount())) == 0;

            if (aprobado) {
                BoletaResponse pagada = boletaService.marcarPagada(boleta.id(), resultado.getAuthorizationCode());
                // El correo de confirmación sale recién ahora que el pago está aprobado.
                emailService.enviarConfirmacionOrden(pagada);
                return destinoExito(token);
            }
            boletaService.marcarFallida(boleta.id(), "RECHAZADA");
            return destinoFallo(token, "rechazado");

        } catch (Exception e) {
            log.error("Error al confirmar el pago de la boleta {}: {}", boleta.id(), e.getMessage());
            boletaService.marcarFallida(boleta.id(), "RECHAZADA");
            return destinoFallo(token, "error");
        }
    }

    // Resumen de la compra para las vistas "compra exitosa" y "pago fallido".
    public BoletaResponse resultado(String token) {
        return boletaService.obtenerPorToken(token);
    }

    //Rutas de React a las que se redirige al cliente. Deben existir con estos nombres.
    private String destinoExito(String token) {
        return frontendUrl + "/compra-exitosa?token=" + token;
    }

    private String destinoFallo(String token, String motivo) {
        return frontendUrl + "/pago-fallido?motivo=" + motivo + (token != null ? "&token=" + token : "");
    }
}