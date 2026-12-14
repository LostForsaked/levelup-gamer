package com.levelupgamer.backend.config;

import com.levelupgamer.backend.security.JwtAuthFilter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.io.IOException;
import java.util.List;

@Configuration
public class SecurityConfig {


    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, JwtAuthFilter jwtAuthFilter) throws Exception {
        http

                .cors(Customizer.withDefaults())
                .csrf(csrf -> csrf.disable())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(e -> e
                        .authenticationEntryPoint((req, res, ex) ->
                                escribirError(res, 401, "Debe iniciar sesión"))
                        .accessDeniedHandler((req, res, ex) ->
                                escribirError(res, 403, "No tiene permisos para esta acción")))
                .authorizeHttpRequests(auth -> auth
                        // Públicas: documentación de Swagger.
                        .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**").permitAll()

                        // Los errores internos se redirigen a /error. Si esa ruta exige sesión,
                        // cualquier fallo del servidor se ve como un 401 y esconde el problema real.
                        .requestMatchers("/error").permitAll()
                        .requestMatchers("/probar-webpay.html").permitAll()
                        .requestMatchers("/probar-google.html").permitAll()

                        // Públicas: login y registro.
                        .requestMatchers(HttpMethod.POST, "/api/v1/auth/login", "/api/v1/auth/google", "/api/v1/usuarios/registro").permitAll()

                        // El flujo de pago con Webpay es público: iniciar, retorno de Webpay y resultado.
                        .requestMatchers("/api/v1/pagos/webpay/**").permitAll()

                        // Productos críticos: solo personal (va ANTES de la regla pública de productos).
                        .requestMatchers(HttpMethod.GET, "/api/v1/productos/criticos")
                        .hasAnyRole("ADMINISTRADOR", "VENDEDOR")

                        // La tienda es pública: ver productos y categorías no exige sesión.
                        .requestMatchers(HttpMethod.GET, "/api/v1/productos/**", "/api/v1/categorias/**").permitAll()

                        // Crear, editar y eliminar productos, categorías y usuarios: solo ADMINISTRADOR.
                        .requestMatchers("/api/v1/productos/**", "/api/v1/categorias/**", "/api/v1/usuarios/**")
                        .hasRole("ADMINISTRADOR")

                        // Ver órdenes: solo personal.
                        .requestMatchers(HttpMethod.GET, "/api/v1/boletas/**")
                        .hasAnyRole("ADMINISTRADOR", "VENDEDOR")

                        // La bandeja de correos simulados es solo del administrador.
                        .requestMatchers(HttpMethod.GET, "/api/v1/correos-simulados").hasRole("ADMINISTRADOR")

                        // Reportes del dashboard: solo ADMINISTRADOR.
                        .requestMatchers("/api/v1/reportes/**").hasRole("ADMINISTRADOR")

                        // Cualquier otra ruta exige estar logueado.
                        .anyRequest().authenticated())
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:5173", "http://localhost:3000"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    private void escribirError(HttpServletResponse res, int status, String mensaje) throws IOException {
        res.setStatus(status);
        res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write("{\"status\":" + status + ",\"mensaje\":\"" + mensaje + "\"}");
    }
}