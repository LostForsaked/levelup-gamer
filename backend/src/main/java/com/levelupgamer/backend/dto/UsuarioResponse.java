package com.levelupgamer.backend.dto;

import com.levelupgamer.backend.model.Rol;
import com.levelupgamer.backend.model.Usuario;

import java.time.LocalDate;

//Forma del json que se recibe pero el backend nunca envia la contraseña
public record UsuarioResponse(
        Long id,
        String run,
        String nombre,
        String apellidos,
        String correo,
        LocalDate fechaNacimiento,
        Rol tipoUsuario,
        String Region,
        String comuna,
        String direccion
) {
    public static UsuarioResponse from(Usuario u) {
        return new UsuarioResponse(
                u.getId(),u.getRun(),u.getNombre(),u.getApellidos(),u.getCorreo(),u.getFechaNacimiento(),u.getTipoUsuario(),
                u.getRegion(),u.getComuna(),u.getDireccion()
        );
    }
}
