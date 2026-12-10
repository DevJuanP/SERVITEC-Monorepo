package com.servitec.repository;

import com.servitec.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    @Query("select cm from ChatMessage cm where cm.usuarioId = :usuarioId order by cm.creadoEn asc, cm.id asc")
    List<ChatMessage> findByUsuarioId(@Param("usuarioId") Long usuarioId);

    /** Últimos mensajes del usuario para enviarlos como contexto al modelo. */
    List<ChatMessage> findTop12ByUsuarioIdOrderByCreadoEnDescIdDesc(Long usuarioId);

    @Modifying
    @Transactional
    @Query("delete from ChatMessage cm where cm.usuarioId = :usuarioId")
    void deleteByUsuarioId(@Param("usuarioId") Long usuarioId);
}
