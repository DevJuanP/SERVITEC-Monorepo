package com.servitec.service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

/**
 * Cliente de IBM Watson Assistant (API v2, sesiones con estado).
 *
 * <p>Autenticación: se cambia la IAM API key por un token Bearer que se cachea
 * hasta poco antes de expirar. Las sesiones se guardan por usuario para no crear
 * una nueva en cada mensaje; si IBM responde 404 (sesión expirada) se recrea y
 * se reintenta una vez.</p>
 *
 * <p>Si faltan credenciales o la llamada falla, {@link #responder(Long, String)}
 * devuelve {@code null} y {@link ChatService} usa su respuesta local.</p>
 */
@Service
public class WatsonService {

    private static final Logger log = LoggerFactory.getLogger(WatsonService.class);

    @Value("${app.watson.api-key:}")
    private String apiKey;

    @Value("${app.watson.url:}")
    private String serviceUrl;

    @Value("${app.watson.assistant-id:}")
    private String assistantId;

    @Value("${app.watson.environment-id:}")
    private String environmentId;

    @Value("${app.watson.version:2024-08-25}")
    private String version;

    @Value("${app.watson.iam-url:https://iam.cloud.ibm.com/identity/token}")
    private String iamUrl;

    @Autowired
    private RestTemplate restTemplate;

    /** usuarioId -> session_id de Watson. */
    private final Map<Long, String> sesiones = new ConcurrentHashMap<>();

    private String tokenIam;
    private long tokenExpiraEn = 0L;

    public boolean estaConfigurado() {
        return noVacio(apiKey) && noVacio(serviceUrl) && noVacio(assistantId);
    }

    /**
     * Envía el mensaje a Watson Assistant y devuelve el texto de la respuesta.
     * Devuelve {@code null} si no está configurado o si la llamada falla.
     */
    public String responder(Long usuarioId, String mensaje) {
        if (!estaConfigurado()) {
            return null;
        }
        String texto = sinSaltos(mensaje);
        if (texto.isBlank()) {
            return null;
        }

        try {
            String sesion = sesiones.computeIfAbsent(usuarioId, id -> crearSesion());
            try {
                return enviarMensaje(sesion, usuarioId, texto);
            } catch (HttpStatusCodeException e) {
                if (e.getStatusCode().value() == 404) {
                    // La sesión expiró en IBM: se recrea y se reintenta una vez.
                    sesiones.remove(usuarioId);
                    String nueva = crearSesion();
                    sesiones.put(usuarioId, nueva);
                    return enviarMensaje(nueva, usuarioId, texto);
                }
                throw e;
            }
        } catch (Exception e) {
            log.warn("Watson Assistant no respondió: {}", e.getMessage());
            return null;
        }
    }

    /** Borra la sesión del usuario en IBM (mejor esfuerzo). */
    public void cerrarSesion(Long usuarioId) {
        if (!estaConfigurado()) return;
        String sesion = sesiones.remove(usuarioId);
        if (sesion == null) return;
        try {
            HttpHeaders headers = cabecerasJson();
            restTemplate.exchange(
                    baseUrl() + "/sessions/" + sesion + "?version=" + version,
                    HttpMethod.DELETE,
                    new HttpEntity<>(headers),
                    Void.class);
        } catch (Exception e) {
            log.debug("No se pudo cerrar la sesión de Watson: {}", e.getMessage());
        }
    }

    // ------------------------------------------------------------------
    // Llamadas a la API
    // ------------------------------------------------------------------

    private String crearSesion() {
        HttpHeaders headers = cabecerasJson();
        ResponseEntity<Map> response = restTemplate.exchange(
                baseUrl() + "/sessions?version=" + version,
                HttpMethod.POST,
                new HttpEntity<>(new LinkedHashMap<String, Object>(), headers),
                Map.class);

        Object sessionId = response.getBody() == null ? null : response.getBody().get("session_id");
        if (!(sessionId instanceof String id) || id.isBlank()) {
            throw new IllegalStateException("Watson no devolvió session_id");
        }
        return id;
    }

    private String enviarMensaje(String sesion, Long usuarioId, String texto) {
        Map<String, Object> input = new LinkedHashMap<>();
        input.put("message_type", "text");
        input.put("text", texto);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("input", input);
        body.put("user_id", "servitec-" + usuarioId);

        HttpHeaders headers = cabecerasJson();
        ResponseEntity<Map> response = restTemplate.exchange(
                baseUrl() + "/sessions/" + sesion + "/message?version=" + version,
                HttpMethod.POST,
                new HttpEntity<>(body, headers),
                Map.class);

        return extraerTexto(response.getBody());
    }

    /** Junta todos los textos de output.generic (o del array legacy output.text). */
    @SuppressWarnings("unchecked")
    private String extraerTexto(Map<String, Object> body) {
        if (body == null) return null;
        Object outputObj = body.get("output");
        if (!(outputObj instanceof Map<?, ?> output)) return null;

        List<String> textos = new ArrayList<>();

        Object generic = output.get("generic");
        if (generic instanceof List<?> lista) {
            for (Object item : lista) {
                if (item instanceof Map<?, ?> mapa) {
                    Object tipo = mapa.get("response_type");
                    Object texto = mapa.get("text");
                    if (texto instanceof String s && !s.isBlank()
                            && (tipo == null || "text".equals(tipo))) {
                        textos.add(s.trim());
                    }
                }
            }
        }

        if (textos.isEmpty()) {
            Object legacy = output.get("text");
            if (legacy instanceof List<?> lista) {
                for (Object item : lista) {
                    if (item instanceof String s && !s.isBlank()) {
                        textos.add(s.trim());
                    }
                }
            }
        }

        return textos.isEmpty() ? null : String.join("\n", textos);
    }

    // ------------------------------------------------------------------
    // Autenticación y utilidades
    // ------------------------------------------------------------------

    private HttpHeaders cabecerasJson() {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setAccept(List.of(MediaType.APPLICATION_JSON));
        headers.setBearerAuth(tokenIam());
        return headers;
    }

    private synchronized String tokenIam() {
        long ahora = Instant.now().getEpochSecond();
        if (noVacio(tokenIam) && ahora < tokenExpiraEn - 60) {
            return tokenIam;
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);
        MultiValueMap<String, String> form = new LinkedMultiValueMap<>();
        form.add("grant_type", "urn:ibm:params:oauth:grant-type:apikey");
        form.add("apikey", apiKey);

        ResponseEntity<Map> response = restTemplate.postForEntity(
                iamUrl, new HttpEntity<>(form, headers), Map.class);

        Map<String, Object> body = response.getBody();
        Object accessToken = body == null ? null : body.get("access_token");
        if (!(accessToken instanceof String token) || token.isBlank()) {
            throw new IllegalStateException("IAM no devolvió access_token");
        }

        Object expiracion = body.get("expiration");
        tokenIam = token;
        tokenExpiraEn = expiracion instanceof Number n
                ? n.longValue()
                : ahora + 3600;
        return tokenIam;
    }

    private String baseUrl() {
        String base = serviceUrl.trim();
        while (base.endsWith("/")) {
            base = base.substring(0, base.length() - 1);
        }
        String path = "/v2/assistants/" + assistantId;
        if (noVacio(environmentId)) {
            path += "/environments/" + environmentId;
        }
        return base + path;
    }

    /** Watson rechaza saltos de línea y tabulaciones en input.text. */
    private static String sinSaltos(String texto) {
        return texto == null ? "" : texto.replaceAll("[\\r\\n\\t]+", " ").trim();
    }

    private static boolean noVacio(String valor) {
        return valor != null && !valor.isBlank();
    }
}
