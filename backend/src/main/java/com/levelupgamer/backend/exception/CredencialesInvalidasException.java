package com.levelupgamer.backend.exception;

// Se lanza cuando falla la autenticación (luego será un 401).
public class CredencialesInvalidasException extends RuntimeException {

    // Mensaje por defecto: el del login con correo y contraseña.
    public CredencialesInvalidasException() {
        super("Correo o contraseña incorrectos");
    }

    // Mensaje propio, por ejemplo para un token de Google inválido.
    public CredencialesInvalidasException(String mensaje) {
        super(mensaje);
    }
}