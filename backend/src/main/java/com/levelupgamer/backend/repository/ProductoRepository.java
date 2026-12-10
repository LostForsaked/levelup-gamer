package com.levelupgamer.backend.repository;

import com.levelupgamer.backend.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    //Valida que no se reptia el codigo
    boolean existsByCodigo(String codigo);

    //Productos por categoria
    List<Producto> findByCategoriaId(Long idCategoria);

    //Productos en oferta
    List<Producto> findByEnOfertaTrue();

    //Busca por nombre
    List<Producto> findByNombreContainingIgnoreCase(String texto);

    //Productos Criticos
    @Query("SELECT p FROM Producto p WHERE p.stockCritico IS NOT NULL AND p.stock <= p.stockCritico")
    List<Producto> findCriticos();


}
