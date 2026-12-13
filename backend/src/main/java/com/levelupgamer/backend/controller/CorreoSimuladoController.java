package com.levelupgamer.backend.controller;

import com.levelupgamer.backend.dto.CorreoSimulado;
import com.levelupgamer.backend.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/correos-simulados")
@RequiredArgsConstructor
public class CorreoSimuladoController {

    private final EmailService emailService;

    //mustra los correos enviados desde que arrancó la aplicación
    @GetMapping
    public List<CorreoSimulado> listar(){
        return emailService.correosEnviados();
    }
}
