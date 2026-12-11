package com.levelupgamer.backend.dto;
import com.levelupgamer.backend.model.Rol;
import com.levelupgamer.backend.model.Usuario;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

//Formato del json para crear o editar
public record UsuarioRequest(
        @NotBlank @Size(min = 7, max = 9) String run,
        @NotBlank @Size(max = 50) String nombre,
        @NotBlank @Size(max = 100) String apellidos,
        @NotBlank @Size(max = 100)
        @Pattern(regexp = "^[\\w.+-]+@(duoc\\.cl|profesor\\.duoc\\.cl|gmail\\.com)$",
                 message = "Solo correos @duoc.cl, @profesor.duoc.cl o @gmail.com")
        String correo,
        @Size(min = 4, max = 10, message = "La contraseña debe tener entre 4 y 10 caracteres")
        String password,
        LocalDate fechaNacimiento,
        Rol tipoUsuario,
        String region,
        String comuna,
        @NotBlank @Size(max = 300) String direccion
) {

    //Dto a entidad
    public Usuario toEntity() {
        Usuario u = new Usuario();
        u.setRun(run);
        u.setNombre(nombre);
        u.setApellidos(apellidos);
        u.setCorreo(correo);
        u.setPassword(password);
        u.setFechaNacimiento(fechaNacimiento);
        u.setTipoUsuario(tipoUsuario != null ? tipoUsuario : Rol.Cliente);
        u.setRegion(region);
        u.setComuna(comuna);
        u.setDireccion(direccion);
        return u;
    }
}
