package com.levelupgamer.backend.service;

import com.levelupgamer.backend.exception.ReglaNegocioException;
import com.levelupgamer.backend.model.Rol;
import com.levelupgamer.backend.model.Usuario;
import com.levelupgamer.backend.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

// MockitoExtension crea los "mocks" (dobles falsos) de las dependencias.
// Así se prueba el servicio solo, sin base de datos.
@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {

    @Mock UsuarioRepository usuarioRepository;
    @Mock PasswordEncoder passwordEncoder;
    @InjectMocks UsuarioService usuarioService;

    private Usuario usuario(String run, Rol rol, String password) {
        Usuario u = new Usuario();
        u.setRun(run);
        u.setNombre("Ana");
        u.setApellidos("Pérez");
        u.setCorreo("ana@gmail.com");
        u.setPassword(password);
        u.setTipoUsuario(rol);
        u.setDireccion("Calle Falsa 123");
        return u;
    }

    @Test
    void registrarEncriptaLaClaveYFuerzaElRolCliente() {
        when(passwordEncoder.encode("abcd1234")).thenReturn("HASH");
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(i -> i.getArgument(0));

        // Aunque el JSON intente pedir ADMINISTRADOR, el registro público siempre crea CLIENTE.
        Usuario guardado = usuarioService.registrar(usuario("123456785", Rol.Administrador, "abcd1234"));

        assertThat(guardado.getTipoUsuario()).isEqualTo(Rol.Cliente);
        assertThat(guardado.getPassword()).isEqualTo("HASH");
    }

    @Test
    void rechazaUnRunConDigitoVerificadorIncorrecto() {
        assertThatThrownBy(() -> usuarioService.registrar(usuario("123456789", Rol.Cliente, "abcd1234")))
                .isInstanceOf(ReglaNegocioException.class)
                .hasMessageContaining("RUN");
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void rechazaUnCorreoRepetido() {
        when(usuarioRepository.existsByCorreo("ana@gmail.com")).thenReturn(true);

        assertThatThrownBy(() -> usuarioService.registrar(usuario("123456785", Rol.Cliente, "abcd1234")))
                .isInstanceOf(ReglaNegocioException.class)
                // (?i) = ignora mayúsculas; el mensaje real es "Ya existe un usuario con ese Correo".
                .hasMessageMatching("(?i).*correo.*");
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void exigeContrasenaAlCrear() {
        assertThatThrownBy(() -> usuarioService.registrar(usuario("123456785", Rol.Cliente, "")))
                .isInstanceOf(ReglaNegocioException.class)
                .hasMessageContaining("contraseña");
    }
}