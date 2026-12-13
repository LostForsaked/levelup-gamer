package com.levelupgamer.backend.repository;

import com.levelupgamer.backend.model.Boleta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;
import java.util.List;

public interface BoletaRepository extends JpaRepository<Boleta, Long> {

    // Historial de compras de un usuario.
    List<Boleta> findByUsuarioId(Long idUsuario);

    // Todas las boletas, de la más nueva a la más antigua (listado de órdenes del admin).
    List<Boleta> findAllByOrderByFechaDesc();

    // Suma de las ventas ya pagadas. Devuelve null si todavía no hay ninguna.
    @Query("SELECT SUM(b.total) FROM Boleta b WHERE b.estado = 'PAGADA'")
    BigDecimal sumarVentasPagadas();
}