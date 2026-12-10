package com.servitec.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import com.servitec.dto.chat.RespuestaChatDto;
import com.servitec.model.ChatMessage;
import com.servitec.service.ChatService;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    @Autowired
    private ChatService chatService;

    /**
     * Envía un mensaje y devuelve la respuesta del asistente.
     * El usuario se obtiene del JWT (claim "sub"), nunca del cuerpo.
     * Body: {"mensaje": "texto del usuario"}
     */
    @PostMapping("/mensaje")
    public ResponseEntity<Map<String, Object>> enviarMensaje(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody(required = false) Map<String, Object> payload) {

        Long usuarioId = usuarioId(jwt);
        String rol = rol(jwt);
        String mensaje = payload != null && payload.get("mensaje") instanceof String texto ? texto : "";

        RespuestaChatDto respuesta = chatService.responderMensaje(usuarioId, rol, mensaje);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("respuesta", respuesta.respuesta());
        result.put("recomendaciones", respuesta.recomendaciones());
        result.put("proveedor", respuesta.proveedor());
        result.put("usuarioId", usuarioId);

        return ResponseEntity.ok(result);
    }

    /** Historial persistente del usuario autenticado. */
    @GetMapping("/historial")
    public ResponseEntity<List<ChatMessage>> obtenerHistorial(@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(chatService.obtenerHistorial(usuarioId(jwt)));
    }

    /** Borra el historial del usuario autenticado. */
    @DeleteMapping("/historial")
    public ResponseEntity<Map<String, Object>> limpiarHistorial(@AuthenticationPrincipal Jwt jwt) {
        Long usuarioId = usuarioId(jwt);
        chatService.limpiarHistorial(usuarioId);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("mensaje", "Historial limpiado correctamente");
        result.put("usuarioId", usuarioId);
        return ResponseEntity.ok(result);
    }

    // ------------------------------------------------------------------
    // Compatibilidad con clientes anteriores (validando dueño)
    // ------------------------------------------------------------------

    @GetMapping("/historial/{usuarioId}")
    public ResponseEntity<?> obtenerHistorialLegacy(@AuthenticationPrincipal Jwt jwt,
                                                    @PathVariable Long usuarioId) {
        if (!usuarioId(jwt).equals(usuarioId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "No autorizado"));
        }
        return ResponseEntity.ok(chatService.obtenerHistorial(usuarioId));
    }

    @DeleteMapping("/limpiar/{usuarioId}")
    public ResponseEntity<?> limpiarHistorialLegacy(@AuthenticationPrincipal Jwt jwt,
                                                    @PathVariable Long usuarioId) {
        if (!usuarioId(jwt).equals(usuarioId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "No autorizado"));
        }
        chatService.limpiarHistorial(usuarioId);
        return ResponseEntity.ok(Map.of("mensaje", "Historial limpiado correctamente"));
    }

    private static Long usuarioId(Jwt jwt) {
        if (jwt == null || jwt.getSubject() == null || jwt.getSubject().isBlank()) {
            throw new IllegalStateException("Token sin usuario");
        }
        return Long.valueOf(jwt.getSubject());
    }

    /** El rol viaja en el claim "rol" emitido por TokenService. */
    private static String rol(Jwt jwt) {
        if (jwt == null) {
            return "cliente";
        }
        String rol = jwt.getClaimAsString("rol");
        return (rol == null || rol.isBlank()) ? "cliente" : rol.trim().toLowerCase(Locale.ROOT);
    }
}
