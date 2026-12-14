package com.levelupgamer.backend.controller;

import com.levelupgamer.backend.dto.BoletaRequest;
import com.levelupgamer.backend.dto.BoletaResponse;
import com.levelupgamer.backend.dto.IniciarPagoResponse;
import com.levelupgamer.backend.service.PagoWebpayService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/api/v1/pagos/webpay")
@RequiredArgsConstructor
public class PagoWebpayController {

    private final PagoWebpayService pagoService;

    // crea la boleta pendiente e inicia el proceso webpay
    @PostMapping("/iniciar")
    public ResponseEntity<IniciarPagoResponse> iniciar(@Valid @RequestBody BoletaRequest request,
                                                       Authentication authentication) {
        String correo = (authentication != null
                && authentication.isAuthenticated()
                && !(authentication instanceof AnonymousAuthenticationToken))
                ? authentication.getName() : null;
        return ResponseEntity.status(HttpStatus.CREATED).body(pagoService.iniciar(request, correo));
    }

    // Get cuando el cliente completa el pago y Post cuando no
    @RequestMapping(value = "/retorno", method = {RequestMethod.GET, RequestMethod.POST})
    public ResponseEntity<Void> retorno(
            @RequestParam(name = "token_ws", required = false) String tokenWs,
            @RequestParam(name = "TBK_TOKEN", required = false) String tbkToken,
            @RequestParam(name = "TBK_ORDEN_COMPRA", required = false) String tbkOrdenCompra) {
        String destino = pagoService.procesarRetorno(tokenWs, tbkToken, tbkOrdenCompra);
        return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(destino)).build();
    }

    // Resumen de la compra
    @GetMapping("/resultado")
    public BoletaResponse resultado(@RequestParam("token") String token) {
        return pagoService.resultado(token);
    }
}