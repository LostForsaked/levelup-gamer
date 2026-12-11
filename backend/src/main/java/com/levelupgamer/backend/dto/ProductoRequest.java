package com.levelupgamer.backend.dto;

import com.levelupgamer.backend.model.Categoria;
import com.levelupgamer.backend.model.Producto;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

//Formato del json para crear o editar
public record ProductoRequest(
        @NotBlank @Size(min = 3) String codigo,
        @NotBlank @Size(max = 100) String nombre,
        @Size(max = 500) String descripcion,
        @NotNull @DecimalMin("0.0")BigDecimal precio,
        @NotNull @Min(0) Integer stock,
        @Min(0) Integer stockCritico,
        String imagen,
        @Size(max = 50) String plataforma,
        Boolean enOferta,
        @NotNull Long idCategoria
        ) {
    //Dto a entidad
    public Producto toEntity() {
        Producto p = new Producto();
        p.setCodigo(codigo);
        p.setNombre(nombre);
        p.setDescripcion(descripcion);
        p.setPrecio(precio);
        p.setStock(stock);
        p.setStockCritico(stockCritico);
        p.setImagen(imagen);
        p.setPlataforma(plataforma);
        p.setEnOferta(enOferta != null ? enOferta : false);

        // categoria se setea con el id
        Categoria c = new Categoria();
        c.setId(idCategoria);
        p.setCategoria(c);
        return p;
    }
}
