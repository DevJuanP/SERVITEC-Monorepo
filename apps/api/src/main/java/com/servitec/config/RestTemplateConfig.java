package com.servitec.config;

import java.time.Duration;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;

/**
 * Cliente HTTP usado por {@code ChatService} para llamar a la API de DeepSeek.
 * Spring Boot no expone un {@code RestTemplate} por defecto, así que se declara aquí.
 * Los timeouts evitan que el chatbot deje la petición colgada si DeepSeek no responde.
 */
@Configuration
public class RestTemplateConfig {

    @Bean
    public RestTemplate restTemplate() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(15));
        return new RestTemplate(factory);
    }
}
