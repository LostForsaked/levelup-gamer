package com.levelupgamer.backend.api;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// Levanta TODA la aplicación (con H2 en memoria y los datos iniciales) y llama a la API
// como lo haría React, pasando por Spring Security y los roles.
@SpringBootTest
@AutoConfigureMockMvc
class ApiSeguridadTest {

    @Autowired MockMvc mockMvc;

    private static final String REGISTRO = """
            {"run":"%s","nombre":"Luis","apellidos":"Soto","correo":"%s","password":"abcd1234",
             "tipoUsuario":"Administrador","region":"Región Metropolitana","comuna":"Santiago",
             "direccion":"Calle 1"}
            """;

    // Inicia sesión con una cuenta de los datos iniciales y devuelve su token JWT.
    private String login(String correo, String password) throws Exception {
        String cuerpo = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"correo\":\"" + correo + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        return JsonPath.read(cuerpo, "$.token");
    }

    private String admin()    throws Exception { return "Bearer " + login("admin@duoc.cl", "admin1234"); }
    private String vendedor() throws Exception { return "Bearer " + login("vendedor@duoc.cl", "vend1234"); }
    private String cliente()  throws Exception { return "Bearer " + login("cliente@duoc.cl", "cli1234"); }

    //  Rutas públicas

    @Test
    void elCatalogoDeProductosEsPublico() throws Exception {
        mockMvc.perform(get("/api/v1/productos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(greaterThanOrEqualTo(16)));
    }

    @Test
    void elLoginConClaveIncorrectaDa401() throws Exception {
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"correo\":\"admin@duoc.cl\",\"password\":\"mala\"}"))
                .andExpect(status().isUnauthorized());
    }

    //  Permisos por rol

    @Test
    void sinTokenNoSePuedeCrearUnaCategoria() throws Exception {
        mockMvc.perform(post("/api/v1/categorias")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Sin token\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void unClienteNoPuedeCrearCategorias() throws Exception {
        mockMvc.perform(post("/api/v1/categorias")
                        .header("Authorization", cliente())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Cliente no puede\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void elAdministradorSiPuedeCrearCategorias() throws Exception {
        mockMvc.perform(post("/api/v1/categorias")
                        .header("Authorization", admin())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"Cat-" + System.nanoTime() + "\"}"))
                .andExpect(status().isCreated());
    }

    @Test
    void elVendedorVeLasOrdenesPeroNoUsuariosNiReportes() throws Exception {
        mockMvc.perform(get("/api/v1/boletas").header("Authorization", vendedor()))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/v1/usuarios").header("Authorization", vendedor()))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/reportes/resumen").header("Authorization", vendedor()))
                .andExpect(status().isForbidden());
    }

    @Test
    void elReporteDelDashboardEsSoloDelAdministrador() throws Exception {
        mockMvc.perform(get("/api/v1/reportes/resumen").header("Authorization", admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProductos").value(greaterThanOrEqualTo(16)));
        mockMvc.perform(get("/api/v1/reportes/resumen").header("Authorization", cliente()))
                .andExpect(status().isForbidden());
    }

    //  Registro de usuarios

    @Test
    void elRegistroCreaUnClienteSinDevolverLaClaveYEnviaLaBienvenida() throws Exception {
        // Aunque se pida ADMINISTRADOR, el registro público crea un CLIENTE.
        mockMvc.perform(post("/api/v1/usuarios/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(REGISTRO.formatted("444444444", "nuevo@gmail.com")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.tipoUsuario").value("Cliente"))
                .andExpect(jsonPath("$.password").doesNotExist());

        // El correo de bienvenida aparece en la bandeja simulada (el más nuevo primero).
        mockMvc.perform(get("/api/v1/correos-simulados").header("Authorization", admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].para").value("nuevo@gmail.com"))
                .andExpect(jsonPath("$[0].asunto").value(containsString("Bienvenido")));
    }

    @Test
    void elRegistroRechazaUnRunConDigitoVerificadorMalo() throws Exception {
        mockMvc.perform(post("/api/v1/usuarios/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(REGISTRO.formatted("123456789", "otro@gmail.com")))
                .andExpect(status().isConflict());
    }

    @Test
    void elRegistroRechazaCorreosDeDominiosNoPermitidos() throws Exception {
        mockMvc.perform(post("/api/v1/usuarios/registro")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(REGISTRO.formatted("555555555", "alguien@hotmail.com")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores.correo").exists());
    }

    // Compra (los casos que fallan antes de llamar a Transbank)

    @Test
    void noSePuedeIniciarUnPagoSinStockSuficiente() throws Exception {
        mockMvc.perform(post("/api/v1/pagos/webpay/iniciar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nombreCliente":"Ana Pérez","correoCliente":"ana@gmail.com",
                                 "direccionEnvio":"Calle Falsa 123",
                                 "items":[{"idProducto":1,"cantidad":9999}]}
                                """))
                .andExpect(status().isConflict());
    }

    @Test
    void noSePuedeIniciarUnPagoConUnProductoInexistente() throws Exception {
        mockMvc.perform(post("/api/v1/pagos/webpay/iniciar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"nombreCliente":"Ana Pérez","correoCliente":"ana@gmail.com",
                                 "direccionEnvio":"Calle Falsa 123",
                                 "items":[{"idProducto":99999,"cantidad":1}]}
                                """))
                .andExpect(status().isNotFound());
    }

    @Test
    void elResultadoDeUnPagoDesconocidoDa404() throws Exception {
        mockMvc.perform(get("/api/v1/pagos/webpay/resultado").param("token", "no-existe"))
                .andExpect(status().isNotFound());
    }
}