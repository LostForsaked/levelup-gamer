package com.levelupgamer.backend.dto;

import com.levelupgamer.backend.model.Producto;

import java.math.BigDecimal;

//Formato del json que se recibe
public record ProductoResponse(
        Long id,
        String codigo,
        String nombre,
        String descripcion,
        BigDecimal precio,
        Integer stock,
        Integer stockCritico,
        String imagen,
        String plataforma,
        Boolean enOferta,
        Long idCategoria,
        String nombreCategoria
) {

    //Respuesta que ve el frontend
    public static ProductoResponse from(Producto p) {
        return new ProductoResponse(
                p.getId(),
                p.getCodigo(),
                p.getNombre(),
                p.getDescripcion(),
                p.getPrecio(),
                p.getStock(),
                p.getStockCritico(),
                p.getImagen(),
                p.getPlataforma(),
                p.getEnOferta(),
                p.getCategoria().getId(),
                p.getCategoria().getNombre()
        );
    }
}
