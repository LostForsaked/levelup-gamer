package com.levelupgamer.backend.config;

import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.OpenAPI;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    //Encabezado de la documentacion swagger
    @Bean
    public OpenAPI apiInfo(){
        return new OpenAPI().info(new Info().title("Api Level Up Gamer").version("v1").description("API REST de la tienda online Level Up Gamer: "
                + "catálogo, usuarios, órdenes y autenticación."));
    }
}
