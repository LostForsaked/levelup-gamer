package com.levelupgamer.backend.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.levelupgamer.backend.exception.CredencialesInvalidasException;
import com.levelupgamer.backend.exception.ReglaNegocioException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.Collections;

// Aísla la librería de Google: recibe el ID token y devuelve los datos del usuario ya verificados.
@Service
public class GoogleTokenService {

    // Datos que usamos de la cuenta de Google.
    public record GoogleUsuario(String correo, String nombre, String apellidos) {}

    private final GoogleIdTokenVerifier verifier;

    public GoogleTokenService(@Value("${google.client-id:}") String clientId) {
        // setAudience: solo se aceptan tokens emitidos para NUESTRA aplicación.
        // Sin esto, un token creado para otra app podría usarse aquí.
        this.verifier = clientId.isBlank() ? null
                : new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), GsonFactory.getDefaultInstance())
                .setAudience(Collections.singletonList(clientId))
                .build();
    }

    public GoogleUsuario verificar(String idToken) {
        if (verifier == null) {
            throw new ReglaNegocioException("El inicio de sesión con Google no está configurado en el servidor");
        }
        try {
            // Verifica firma, audiencia, emisor y expiración. Devuelve null si algo no cuadra.
            GoogleIdToken token = verifier.verify(idToken);
            if (token == null) {
                throw new CredencialesInvalidasException("Token de Google inválido o vencido");
            }
            GoogleIdToken.Payload datos = token.getPayload();

            // Solo se confía en correos que Google ya verificó.
            if (!Boolean.TRUE.equals(datos.getEmailVerified())) {
                throw new CredencialesInvalidasException("El correo de la cuenta de Google no está verificado");
            }

            String correo = datos.getEmail();
            String nombre = (String) datos.get("given_name");
            String apellidos = (String) datos.get("family_name");
            // Respaldo por si la cuenta no trae nombre o apellido.
            if (nombre == null || nombre.isBlank()) {
                nombre = correo.substring(0, correo.indexOf('@'));
            }
            if (apellidos == null || apellidos.isBlank()) {
                apellidos = "-";
            }
            return new GoogleUsuario(correo, nombre, apellidos);

        } catch (GeneralSecurityException | IOException e) {
            throw new CredencialesInvalidasException("No se pudo verificar la cuenta de Google");
        }
    }
}