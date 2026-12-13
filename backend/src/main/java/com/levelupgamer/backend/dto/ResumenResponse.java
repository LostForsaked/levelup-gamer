package com.levelupgamer.backend.dto;

import java.math.BigDecimal;
import java.util.List;

//datos para armar el dashboard del admin
public record ResumenResponse(
        long totalProductos,
        long productosCriticos,
        long totalUsuarios,
        long totalBoletas,
        BigDecimal ventasTotales,
        List<ProductoVendido> masVendidos
) {
    public record ProductoVendido(String nombre, long unidades) {}
}