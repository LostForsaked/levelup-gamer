package com.levelupgamer.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.util.List;

// json que se envia desde checkout. se arma con el carrito y datos del formulario. si el cliente ya inicio sesion
//se completa con sus datos. el backend calcula los precios de la bd.
public record BoletaRequest(
        @NotBlank @Size(max = 100) String nombreCliente,
        @NotBlank @Size(max = 100)
        @Pattern(regexp = "^[\\w.+-]+@(duoc\\.cl|profesor\\.duoc\\.cl|gmail\\.com)$",
                message = "Solo correos @duoc.cl, @profesor.duoc.cl o @gmail.com")
        String correoCliente,
        @NotBlank @Size(max = 300) String direccionEnvio,
        //no se puede comprar con el carrito vacio. valida tambien cada item
        @NotEmpty List<@Valid Item> items
) {
    //selecciona un producto del carrito. cual y cuantos.
    public record Item(
            @NotNull Long idProducto,
            @NotNull @Min(1) Integer cantidad
    ) {}
}
