package com.levelupgamer.backend.util;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Value;

import static org.assertj.core.api.Assertions.assertThat;

class RunUtilTest {

    //@ParameterizedTest repite la misma prueba con cada valor de la lista
    @ParameterizedTest
    @ValueSource(strings = {"123456785", "111111111", "6000000K"})
    void aceptaRunsConDigitoVerificadorCorrecto(String run) {
        assertThat(RunUtil.esValido(run)).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "123456789",     //digito verificador incorrecto
            "12345678K",     //digito verificador incorrecto
            "6000000k",      //la k debe ser mayuscula
            "12.345.678-5",  //no se permite con puntos y guion
            "123456",        //muy corto
            "1234567890",    //muy largo
            "abc"
    })
    void rechazaRunsInvalidos(String run) {
        assertThat(RunUtil.esValido(run)).isFalse();
    }

    @Test
    void rechazaRunNulo() {
        assertThat(RunUtil.esValido(null)).isFalse();
    }
}
