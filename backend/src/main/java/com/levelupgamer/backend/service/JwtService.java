package com.levelupgamer.backend.service;

import com.levelupgamer.backend.model.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    private final SecretKey key;
    private final long expiracionMs;

    //el @Value lee los valores que están en el application properties
    public JwtService(@Value("${jwt.secret}")  String secret,
                      @Value("${jwt.expiration-ms}") long expiracionMs){
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expiracionMs = expiracionMs;
    }

    //Esto crea el token con el correo, rol, id y expiracion. No se encripta así que 0 contraseñas
    public String generateToken(Usuario usuario){
        Date ahora = new Date();
        return Jwts.builder()
                .subject(usuario.getCorreo())
                .claim("rol", usuario.getTipoUsuario().name())
                .claim("id", usuario.getId())
                .issuedAt(ahora)
                .expiration(new Date(ahora.getTime()+ expiracionMs))
                .signWith(key)
                .compact();
    }

    //Verifica la firma  y la expiracion
    public Claims leerClaims(String token){
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }
}
