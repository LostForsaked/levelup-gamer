package com.levelupgamer.backend.util;

public final class RunUtil {

    private RunUtil() {}

    public static boolean esValido(String run){
        if (run == null || !run.matches("^\\d{6,8}[0-9K]$")){
            return false;
        }
        String cuerpo = run.substring(0, run.length() - 1);
        char dv = run.charAt(run.length() - 1);

        int suma = 0;
        int multiplicador = 2;
        for (int i = cuerpo.length() - 1; i >= 0; i--) {
            suma += Character.getNumericValue(cuerpo.charAt(i)) * multiplicador;
            multiplicador = (multiplicador == 7) ? 2 : multiplicador + 1;
        }

        int resto = 11 - (suma % 11);
        char esperado;
        if (resto == 11) esperado = '0';
        else if (resto == 10) esperado = 'K';
        else esperado = (char) ('0' + resto);

        return dv == esperado;
    }
}
