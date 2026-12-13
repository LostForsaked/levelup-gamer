package com.levelupgamer.backend.controller;

import com.levelupgamer.backend.dto.BoletaRequest;
import com.levelupgamer.backend.dto.BoletaResponse;
import com.levelupgamer.backend.service.BoletaService;
import com.levelupgamer.backend.service.EmailService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/boletas")
@RequiredArgsConstructor
public class BoletaController {

    private final BoletaService boletaService;
    private final EmailService emailService;

    //confirma la compra (checkout). vista "checkout", botón "pagar"
    @PostMapping
    public ResponseEntity<BoletaResponse> crear(@Valid @RequestBody BoletaRequest request, Authentication authentication) {

        //Si no hay token la autenticacion es anonima. el correo solo es de interes si hay sesion
        String correo = (authentication != null && authentication.isAuthenticated()
                && !(authentication instanceof AnonymousAuthenticationToken))
                ? authentication.getName() : null;

        BoletaResponse boleta = boletaService.crear(request, correo);
        // Confirmación de la orden al correo escrito en el checkout.
        emailService.enviarConfirmacionOrden(boleta);
        return ResponseEntity.status(HttpStatus.CREATED).body(boleta);
    }
    //lista las ordenes
    @GetMapping
    public List<BoletaResponse> listar(){
        return boletaService.listar();
    }

    //Detalle de la orden
    @GetMapping("/{id}")
    public BoletaResponse obtener(@PathVariable Long id){
        return boletaService.obtenerPorId(id);
    }
}
