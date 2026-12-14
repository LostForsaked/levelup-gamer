package com.levelupgamer.backend.service;

import com.levelupgamer.backend.model.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    // Clave con la que se FIRMA el token. Si alguien cambia el token,
    // la firma deja de coincidir y se rechaza.
    private final SecretKey key;
    private final long expiracionMs;

    // @Value lee los valores de application.properties.
    public JwtService(@Value("${jwt.secret}") String secret,
                      @Value("${jwt.expiration-ms}") long expiracionMs) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expiracionMs = expiracionMs;
    }

    // Crea el token. Adentro va: quién es (correo), su rol, su id y cuándo expira.
    // El token NO va encriptado, solo firmado: nunca guardes contraseñas en él.
    public String generarToken(Usuario usuario) {
        Date ahora = new Date();
        return Jwts.builder()
                .subject(usuario.getCorreo())
                .claim("rol", usuario.getTipoUsuario().name())
                .claim("id", usuario.getId())
                .issuedAt(ahora)
                .expiration(new Date(ahora.getTime() + expiracionMs))
                .signWith(key)
                .compact();
    }

    // Verifica la firma y la expiración, y devuelve el contenido del token.
    // Si el token es falso o venció, lanza una excepción.
    public Claims leerClaims(String token) {
        return Jwts.parser().verifyWith(key).build()
                .parseSignedClaims(token)
                .getPayload();
    }
}