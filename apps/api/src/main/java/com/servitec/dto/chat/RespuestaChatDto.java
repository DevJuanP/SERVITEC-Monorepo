package com.servitec.dto.chat;

import java.util.List;

/**
 * Respuesta del asistente: texto para el chat, recomendaciones estructuradas
 * y proveedor que respondió ({@code gemini}, {@code watson} o {@code local}).
 */
public record RespuestaChatDto(String respuesta, List<RecomendacionDto> recomendaciones, String proveedor) {
}
