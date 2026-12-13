package com.levelupgamer.backend.controller;

import com.levelupgamer.backend.dto.ResumenResponse;
import com.levelupgamer.backend.service.ReporteService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reportes")
@RequiredArgsConstructor
public class ReporteController {

    private final ReporteService reporteService;

    // Home del admin
    @GetMapping("/resumen")
    public ResumenResponse resumen() {
        return reporteService.resumen();
    }
}