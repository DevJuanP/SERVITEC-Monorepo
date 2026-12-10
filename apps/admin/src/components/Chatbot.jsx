import React, { useEffect, useRef, useState } from "react";
import api from "../servicios/api";
import "./Chatbot.css";

/* ============================================================
   Chatbot persistente del panel de administración
   Responde solo preguntas relacionadas con SERVITEC.
   El historial se conserva en localStorage.
   ============================================================ */

const MENSAJE_INICIAL = {
  id: "inicial",
  role: "bot",
  text: "Hola. Soy el asistente virtual de SERVITEC. Puedo ayudarte con información sobre el sistema, productos, servicios, contacto y horarios. ¿En qué puedo ayudarte?",
};

const CONOCIMIENTO = {
  nombre: "SERVITEC",
  descripcion:
    "sistema de venta de hardware y servicio técnico para clientes y empresas",
  productos:
    "laptops gamer, PC armadas y componentes como memorias, discos y placas madre",
  servicios:
    "mantenimiento preventivo, reparación de hardware y optimización de equipos",
  whatsapp: "+51 924 009 439",
  email: "ventas@servitec.pe",
  ubicacion: "nuestra tienda y taller técnico SERVITEC",
  horarios:
    "lunes a viernes de 8:00 a 18:00 y sábados de 9:00 a 13:00",
};

function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function generarRespuesta(entrada) {
  const t = normalizar(entrada);

  if (/(hola|buenas|hello|hey|saludos)/.test(t)) {
    return `Hola. Soy el asistente virtual de ${CONOCIMIENTO.nombre}. Puedo ayudarte con información sobre productos, servicios, contacto y horarios. ¿Qué deseas consultar?`;
  }

  if (/(cita|agenda|reserva|horario disponible)/.test(t)) {
    return "Puedes agendar una cita desde la sección Citas del panel o desde la página pública /citas. Allí eliges asesor, tipo de cita, fecha y franja horaria disponible.";
  }

  if (/(producto|catalogo|laptop|computadora|\bpc\b|componente|precio|stock|inventario)/.test(t)) {
    return `En ${CONOCIMIENTO.nombre} trabajamos con ${CONOCIMIENTO.productos}. Puedes revisar el inventario completo en la sección Catálogo del panel.`;
  }

  if (/(servicio|mantenimiento|reparacion|optimizacion|tecnico|soporte)/.test(t)) {
    return `Nuestros servicios técnicos son: ${CONOCIMIENTO.servicios}. Si necesitas uno, agenda una cita desde la sección Citas.`;
  }

  if (/(contacto|whatsapp|telefono|correo|email|comunicar)/.test(t)) {
    return `Puedes contactarnos por WhatsApp al ${CONOCIMIENTO.whatsapp} o al correo ${CONOCIMIENTO.email}. También nos encuentras en ${CONOCIMIENTO.ubicacion}.`;
  }

  if (/(horario|atencion|abierto|abren|cierran)/.test(t)) {
    return `Nuestro horario de atención es ${CONOCIMIENTO.horarios}.`;
  }

  if (/(reporte|estadistica|resumen|informe|dashboard|metrica)/.test(t)) {
    return "En el Dashboard puedes ver los indicadores del sistema: productos en catálogo, stock agotado, total de citas, efectividad y el resumen semanal. Usa el menú lateral para entrar a cada sección.";
  }

  if (/(quienes|empresa|acerca|servitec|negocio)/.test(t)) {
    return `${CONOCIMIENTO.nombre} es un ${CONOCIMIENTO.descripcion}. ${CONOCIMIENTO.descripcion.charAt(0).toUpperCase() + CONOCIMIENTO.descripcion.slice(1)}. Atendemos en ${CONOCIMIENTO.ubicacion} con horario ${CONOCIMIENTO.horarios}.`;
  }

  return "Solo puedo responder preguntas sobre SERVITEC: productos, catálogo, servicios técnicos, citas, contacto, horarios o reportes del sistema. ¿Sobre cuál de estos temas deseas consultar?";
}

const Chatbot = () => {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState([MENSAJE_INICIAL]);
  const [texto, setTexto] = useState("");
  const [escribiendo, setEscribiendo] = useState(false);
  const listaRef = useRef(null);
  const temporizadorRef = useRef(null);
  const entradaRef = useRef(null);

  // Recuperar historial guardado
  useEffect(() => {
    try {
      const guardado = localStorage.getItem("servitec_chatbot_historial");
      if (!guardado) return;
      const parseado = JSON.parse(guardado);
      if (Array.isArray(parseado) && parseado.length > 0) {
        setMensajes(parseado.slice(-50));
      }
    } catch (error) {
      console.warn("No se pudo leer el historial del chatbot:", error);
    }
  }, []);

  // Guardar historial
  useEffect(() => {
    try {
      localStorage.setItem(
        "servitec_chatbot_historial",
        JSON.stringify(mensajes.slice(-50))
      );
    } catch (error) {
      console.warn("No se pudo guardar el historial del chatbot:", error);
    }
  }, [mensajes]);

  // Desplazar al último mensaje
  useEffect(() => {
    if (listaRef.current) {
      listaRef.current.scrollTop = listaRef.current.scrollHeight;
    }
  }, [mensajes, escribiendo, abierto]);

  // Enfocar el campo al abrir
  useEffect(() => {
    if (abierto && entradaRef.current) {
      entradaRef.current.focus();
    }
  }, [abierto]);

  // Limpiar temporizador al desmontar
  useEffect(() => {
    return () => {
      if (temporizadorRef.current) {
        clearTimeout(temporizadorRef.current);
      }
    };
  }, []);

  const enviar = async () => {
    const limpio = texto.trim();
    if (!limpio || escribiendo) return;

    const marca = Date.now();
    setMensajes((prev) => [
      ...prev,
      { id: `u-${marca}`, role: "user", text: limpio },
    ]);
    setTexto("");
    setEscribiendo(true);

    const usuarioId = Number(localStorage.getItem("usuarioId")) || 1;

    try {
      // El backend responde con datos reales del sistema (y usa Gemini si hay clave).
      const { data } = await api.post("/api/chat/mensaje", {
        usuarioId,
        mensaje: limpio,
      });
      const respuesta =
        typeof data?.respuesta === "string" && data.respuesta.trim()
          ? data.respuesta.trim()
          : generarRespuesta(limpio);

      setMensajes((prev) => [
        ...prev,
        { id: `b-${marca}`, role: "bot", text: respuesta },
      ]);
    } catch (error) {
      // Si la API no está disponible, se conserva una respuesta local breve.
      setMensajes((prev) => [
        ...prev,
        { id: `b-${marca}`, role: "bot", text: generarRespuesta(limpio) },
      ]);
    } finally {
      setEscribiendo(false);
    }
  };

  const manejarTecla = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviar();
    }
  };

  const limpiarHistorial = () => {
    if (temporizadorRef.current) {
      clearTimeout(temporizadorRef.current);
    }
    setEscribiendo(false);
    setMensajes([MENSAJE_INICIAL]);
  };

  return (
    <>
      {abierto && (
        <section className="chatbot-panel" aria-label="Asistente virtual SERVITEC">
          <header className="chatbot-panel__cabecera">
            <div className="chatbot-panel__identidad">
              <span className="chatbot-panel__avatar" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
              </span>
              <div>
                <strong>Asistente SERVITEC</strong>
                <span>Consultas del sistema</span>
              </div>
            </div>
            <div className="chatbot-panel__acciones">
              <button
                type="button"
                className="chatbot-panel__boton"
                onClick={limpiarHistorial}
                title="Limpiar conversación"
                aria-label="Limpiar conversación"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
              <button
                type="button"
                className="chatbot-panel__boton"
                onClick={() => setAbierto(false)}
                title="Cerrar chat"
                aria-label="Cerrar chat"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </header>

          <div className="chatbot-panel__mensajes" ref={listaRef}>
            {mensajes.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.role === "bot"
                    ? "chatbot-mensaje chatbot-mensaje--bot"
                    : "chatbot-mensaje chatbot-mensaje--usuario"
                }
              >
                <span className="chatbot-mensaje__autor">
                  {msg.role === "bot" ? "SERVITEC" : "Tú"}
                </span>
                <p>{msg.text}</p>
              </div>
            ))}
            {escribiendo && (
              <div className="chatbot-mensaje chatbot-mensaje--bot">
                <span className="chatbot-mensaje__autor">SERVITEC</span>
                <p className="chatbot-mensaje__escribiendo">
                  <span />
                  <span />
                  <span />
                </p>
              </div>
            )}
          </div>

          <div className="chatbot-panel__entrada">
            <input
              ref={entradaRef}
              type="text"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={manejarTecla}
              placeholder="Escribe tu pregunta..."
              aria-label="Mensaje para el asistente"
            />
            <button
              type="button"
              onClick={enviar}
              disabled={!texto.trim() || escribiendo}
              title="Enviar mensaje"
              aria-label="Enviar mensaje"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </section>
      )}

      <button
        type="button"
        className={abierto ? "chatbot-burbuja chatbot-burbuja--activa" : "chatbot-burbuja"}
        onClick={() => setAbierto((prev) => !prev)}
        aria-label={abierto ? "Cerrar asistente virtual" : "Abrir asistente virtual"}
        title={abierto ? "Cerrar asistente" : "Abrir asistente"}
      >
        {abierto ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
          </svg>
        )}
      </button>
    </>
  );
};

export default Chatbot;