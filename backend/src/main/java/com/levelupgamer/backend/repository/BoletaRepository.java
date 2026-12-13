package com.levelupgamer.backend.repository;

import com.levelupgamer.backend.model.Boleta;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;


public interface BoletaRepository extends JpaRepository<Boleta, Long> {

    //Historial compras usuario
    List<Boleta> findByUsuarioId(Long idUsuario);

    List<Boleta> findAllByOrderByFechaDesc();
}
