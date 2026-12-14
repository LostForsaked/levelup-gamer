package com.levelupgamer.backend.controller;

import com.levelupgamer.backend.dto.BoletaResponse;
import com.levelupgamer.backend.service.BoletaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/boletas")
@RequiredArgsConstructor
public class BoletaController {

    private final BoletaService boletaService;

    //Listado de las ordenes
    @GetMapping
    public List<BoletaResponse> listar() {
        return boletaService.listar();
    }

    // detalle de una orden en especifico
    @GetMapping("/{id}")
    public BoletaResponse obtener(@PathVariable Long id) {
        return boletaService.obtenerPorId(id);
    }
}