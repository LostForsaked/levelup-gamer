package com.levelupgamer.backend.dto;

import com.levelupgamer.backend.model.Boleta;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

//Json de la compra que se recibe
public record BoletaResponse(
        Long id,
        LocalDateTime fecha,
        String estado,
        String nombreCliente,
        String correoCliente,
        String direccionEnvio,
        Long idUsuario,
        BigDecimal neto,
        BigDecimal iva,
        BigDecimal total,
        List<DetalleResponse> detalles

) {
    public record DetalleResponse(
            Long idProducto,
            String nombreProducto,
            Integer cantidad,
            BigDecimal precioUnitario,
            BigDecimal subtotal
    ){}

    public static BoletaResponse from( Boleta b) {

        BigDecimal total = b.getTotal();
        BigDecimal neto = total.divide(new BigDecimal("1.19"), 0, RoundingMode.HALF_UP);
        BigDecimal iva = total.subtract(neto);

        List<DetalleResponse> detalles = b.getDetalles().stream()
                .map(d -> new DetalleResponse(
                        d.getProducto().getId(),
                        d.getProducto().getNombre(),
                        d.getCantidad(),
                        d.getPrecioUnitario(),
                        d.getPrecioUnitario().multiply(BigDecimal.valueOf(d.getCantidad()))
                )).toList();

        return new BoletaResponse(
                b.getId(), b.getFecha(), b.getEstado(),
                b.getNombreCliente(), b.getCorreoCliente(), b.getDireccionEnvio(),
                b.getUsuario() != null ? b.getUsuario().getId() : null,
                neto, iva, total, detalles
        );

    }
}
