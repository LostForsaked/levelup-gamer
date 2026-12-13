package com.levelupgamer.backend.service;

import com.levelupgamer.backend.dto.BoletaResponse;
import com.levelupgamer.backend.model.Usuario;
import org.springframework.stereotype.Component;


import java.text.NumberFormat;
import java.util.Locale;

//Arma el asunto y el texto de cada correo
@Component
public class PlantillasCorreo {

    // Asunto y cuerpo del correo
    public record Mensaje(String asunto, String cuerpo){}

    //formato peso chileno
    private final NumberFormat clp = NumberFormat.getCurrencyInstance(Locale.forLanguageTag("es-CL"));

    public Mensaje bienvenida(Usuario usuario) {
        String cuerpo = "Hola " + usuario.getNombre() + ",\n\n"
                + "¡Te damos la bienvenida a Level Up Gamer! Tu cuenta ya está activa "
                + "y puedes iniciar sesión con tu correo " + usuario.getCorreo() + ".\n\n"
                + "Nos vemos en la tienda,\nEl equipo de Level Up Gamer";
        // Nunca se incluye la contraseña en un correo.
        return new Mensaje("Bienvenido/a a Level Up Gamer", cuerpo);
    }

    public Mensaje confirmacionOrden(BoletaResponse boleta) {
        StringBuilder sb = new StringBuilder();
        sb.append("Hola ").append(boleta.nombreCliente()).append(",\n\n")
                .append("Recibimos tu compra. Este es el resumen de la boleta N° ")
                .append(boleta.id()).append(":\n\n");

        for (BoletaResponse.DetalleResponse d : boleta.detalles()) {
            sb.append("- ").append(d.nombreProducto())
                    .append(" x").append(d.cantidad())
                    .append("  ").append(clp.format(d.subtotal())).append("\n");
        }

        sb.append("\nNeto: ").append(clp.format(boleta.neto()))
                .append("\nIVA (19%): ").append(clp.format(boleta.iva()))
                .append("\nTotal: ").append(clp.format(boleta.total()))
                .append("\n\nDirección de envío: ").append(boleta.direccionEnvio())
                .append("\nEstado: ").append(boleta.estado())
                .append("\n\nGracias por comprar en Level Up Gamer.");

        return new Mensaje("Confirmación de tu compra N° " + boleta.id(), sb.toString());
    }
}
