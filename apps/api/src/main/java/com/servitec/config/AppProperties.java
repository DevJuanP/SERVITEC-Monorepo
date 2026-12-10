package com.servitec.config;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app")
public record AppProperties(Security security, Cors cors) {

    /** Secreto de desarrollo usado solo si JWT_SECRET no está definido o es demasiado corto. */
    public static final String SECRETO_POR_DEFECTO = "ServitecJWTDefault2026Minimo32BytesSeguro123";

    public record Security(String jwtSecret, long jwtExpirationMinutes) {

        /**
         * Secreto efectivo para firmar y validar JWT.
         * Debe usarse en ambos lados: si la firma y la validación leen valores
         * distintos, el token emitido se rechaza con 401 en la siguiente petición.
         */
        public String secretoEfectivo() {
            if (jwtSecret == null || jwtSecret.isBlank()
                    || jwtSecret.getBytes(StandardCharsets.UTF_8).length < 32) {
                return SECRETO_POR_DEFECTO;
            }
            return jwtSecret;
        }
    }

    public record Cors(List<String> allowedOrigins) {
    }

    /** Clave de API de Google Gemini (cargar desde Variable de entorno: GEMINI_API_KEY) */
    public record Gemini(String apiKey) {
        public static Gemini fromEnv() {
            String key = System.getenv().get("GEMINI_API_KEY");
            return new Gemini(key != null ? key : "");
        }
    }
}
