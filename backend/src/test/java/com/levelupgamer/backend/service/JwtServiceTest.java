package com.levelupgamer.backend.service;

import com.levelupgamer.backend.model.Rol;
import com.levelupgamer.backend.model.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    // Las claves HMAC-SHA exigen al menos 32 caracteres (256 bits).
    private static final String CLAVE = "clave-de-pruebas-levelup-gamer-0123456789-abcdef";
    private static final String OTRA_CLAVE = "otra-clave-distinta-de-pruebas-0123456789-xyz";

    private final JwtService jwtService = new JwtService(CLAVE, 3_600_000);

    private Usuario usuario() {
        Usuario u = new Usuario();
        u.setId(7L);
        u.setCorreo("ana@gmail.com");
        u.setTipoUsuario(Rol.Vendedor);
        return u;
    }

    @Test
    void elTokenGuardaCorreoRolEId() {
        Claims claims = jwtService.leerClaims(jwtService.generarToken(usuario()));

        assertThat(claims.getSubject()).isEqualTo("ana@gmail.com");
        // No importa si el rol viaja como VENDEDOR o Vendedor: el filtro lo normaliza.
        assertThat(claims.get("rol", String.class)).isEqualToIgnoringCase("Vendedor");
        assertThat(((Number) claims.get("id")).longValue()).isEqualTo(7L);
    }

    @Test
    void rechazaUnTokenFirmadoConOtraClave() {
        String tokenFalso = new JwtService(OTRA_CLAVE, 3_600_000).generarToken(usuario());

        assertThatThrownBy(() -> jwtService.leerClaims(tokenFalso)).isInstanceOf(JwtException.class);
    }

    @Test
    void rechazaUnTokenVencido() {
        // Duración negativa: el token nace ya vencido.
        String vencido = new JwtService(CLAVE, -1000).generarToken(usuario());

        assertThatThrownBy(() -> jwtService.leerClaims(vencido)).isInstanceOf(JwtException.class);
    }
}