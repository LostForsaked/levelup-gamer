package com.levelupgamer.backend.repository;

import com.levelupgamer.backend.model.DetalleBoleta;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface DetalleBoletaRepository extends JpaRepository<DetalleBoleta, Long> {

    List<DetalleBoleta> findByBoletaId(Long idBoleta);

    // Productos más vendidos: cada fila trae [nombre, unidades vendidas].
    // Pageable limita la cantidad de filas (por ejemplo, las 5 primeras).
    @Query("SELECT d.producto.nombre, SUM(d.cantidad) FROM DetalleBoleta d "
            + "WHERE d.boleta.estado = 'PAGADA' "
            + "GROUP BY d.producto.id, d.producto.nombre "
            + "ORDER BY SUM(d.cantidad) DESC")
    List<Object[]> topProductos(Pageable pageable);
}