package com.levelupgamer.backend.service;

import com.levelupgamer.backend.dto.BoletaResponse;
import com.levelupgamer.backend.dto.CorreoSimulado;
import com.levelupgamer.backend.model.Usuario;

import java.util.List;

public interface EmailService {

    void enviarBienvenida(Usuario usuario);

    void enviarConfirmacionOrden(BoletaResponse boleta);

    default List<CorreoSimulado> correosEnviados(){
        return List.of();
    }
}
