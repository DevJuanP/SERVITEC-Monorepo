package com.servitec.dto.chat;

import java.math.BigDecimal;

/**
 * Producto sugerido por el asistente, con un motivo breve y directo.
 * Se devuelve aparte del texto para que el frontend pueda mostrarlo como tarjeta.
 */
public record RecomendacionDto(
        Long id,
        String nombre,
        BigDecimal precio,
        int stock,
        String categoria,
        String motivo) {
}
