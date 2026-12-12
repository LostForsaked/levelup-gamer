package com.levelupgamer.backend.exception;

//Se lanza cuando el correo o la contraseña no coinciden
public class CredencialesInvalidasException extends RuntimeException {
    public CredencialesInvalidasException() {
        super("Correo o contraseña incorrectos");
    }
}
