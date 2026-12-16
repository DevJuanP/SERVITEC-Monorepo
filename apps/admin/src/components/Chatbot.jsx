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

/**
 * Genera una respuesta usando el backend (DeepSeek + contexto real).
 * Si el backend falla o no tiene datos, cae back a la respuesta local.
 */
function generarRespuestaBackend(entrada, rol) {
  const t = normalizar(entrada);
  // Preguntas de saludo
  if (/^(hola|buenas|hello|hey|saludos)$/.test(t)) {
    return `Hola. Soy el asistente virtual de SERVITEC. Puedo ayudarte con información sobre productos, servicios, contacto y horarios. ¿Qué deseas consultar?`;
  }
  if (/^(hola|buenas|hello|hey|saludos)\s/.test(t)) {
    return `Hola. Soy el asistente virtual de SERVITEC. Puedo ayudarte con información sobre productos, servicios, contacto y horarios. ¿Qué deseas consultar?`;
  }
  // Citas
  if (/(cita|agenda|reserva|horario disponible)/.test(t)) {
    return "Puedes agendar una cita desde la sección Citas del panel o desde la página pública /citas. Allí eliges asesor, tipo de cita, fecha y franja horaria disponible.";
  }
  // Productos/catalogo
  if (/(producto|catalogo|laptop|computadora|\bpc\b|componente|precio|stock|inventario)/.test(t)) {
    return `En SERVITEC trabajamos con ${CONOCIMIENTO.productos}. Puedes revisar el inventario completo en la sección Catálogo del panel.`;
  }
  // Servicios/mantenimiento
  if (/(servicio|mantenimiento|reparacion|optimizacion|tecnico|soporte)/.test(t)) {
    return `Nuestros servicios técnicos son: ${CONOCIMIENTO.servicios}. Si necesitas uno, agenda una cita desde la sección Citas.`;
  }
  // Contacto
  if (/(contacto|whatsapp|telefono|correo|email|comunicar)/.test(t)) {
    return `Puedes contactarnos por WhatsApp al ${CONOCIMIENTO.whatsapp} o al correo ${CONOCIMIENTO.email}. También nos encuentras en ${CONOCIMIENTO.ubicacion}.`;
  }
  // Horarios
  if (/(horario|atencion|abierto|abren|cierran)/.test(t)) {
    return `Nuestro horario de atención es ${CONOCIMIENTO.horarios}.`;
  }
  // Reportes/dashboard
  if (/(reporte|estadistica|resumen|informe|dashboard|metrica)/.test(t)) {
    return "En el Dashboard puedes ver los indicadores del sistema: productos en catálogo, stock agotado, total de citas, efectividad y el resumen semanal. Usa el menú lateral para entrar a cada sección.";
  }
  // Empresa/quienes somos
  if (/(quienes|empresa|acerca|servitec|negocio)/.test(t)) {
    return `${CONOCIMIENTO.nombre} es un ${CONOCIMIENTO.descripcion}. ${CONOCIMIENTO.descripcion.charAt(0).toUpperCase() + CONOCIMIENTO.descripcion.slice(1)}. Atendemos en ${CONOCIMIENTO.ubicacion} con horario ${CONOCIMIENTO.horarios}.`;
  }
  // FAQs adicionales
  if (coincide(t, "garantia")) {
    return "Los equipos nuevos tienen 12 meses de garantía por defectos de fábrica; el servicio técnico cubre 30 días.";
  }
  if (coincide(t, "envio", "delivery", "reparto")) {
    return "Enviamos en Lima en 24-48 horas y a provincias en 3-5 días hábiles.";
  }
  if (coincide(t, "devolucion", "reembolso")) {
    return "Puedes pedir cambio o devolución dentro de 7 días con boleta y el producto sin uso.";
  }
  if (coincide(t, "pago", "yape", "plin", "tarjeta", "transferencia", "cuotas")) {
    return "Aceptamos efectivo, transferencia, Yape/Plin y tarjetas. Consulta cuotas en la sección de contacto.";
  }
  if (coincide(t, "cotizacion", "cotizar")) {
    return "Para cotizar, indícame el producto o servicio que necesitas y te orientaré; también puedes agendar una cita.";
  }
  if (coincide(t, "usuario", "cliente", "asesor", "personal")) {
    if (!/admin/.test(rol)) {
      return "Solo el administrador puede consultar el total de usuarios. Puedo ayudarte con el catálogo, servicios, contacto u horarios.";
    }
    return "Hay " + (Number(localStorage.getItem("totalUsuarios")) || 0) + " usuarios registrados. Puedes verlos en la sección Usuarios del panel.";
  }
  if (coincide(t, "horario", "atencion", "abierto", "abren", "cierran")) {
    return "Atendemos de lunes a viernes de 8:00 a 18:00 y sábados de 9:00 a 13:00.";
  }
  if (coincide(t, "contacto", "whatsapp", "telefono", "correo", "email")) {
    return "Puedes escribirnos al WhatsApp +51 924 009 439 o a ventas@servitec.pe.";
  }
  if (coincide(t, "servicio", "mantenimiento", "reparacion", "soporte", "tecnico")) {
    return "Ofrecemos mantenimiento preventivo, reparación de hardware y optimización de equipos. Agenda una cita desde la sección Citas.";
  }
  if (coincide(t, "reporte", "estadistica", "resumen", "dashboard", "metrica", "efectividad")) {
    if (!/admin/.test(rol) && !/asesor/.test(rol)) {
      return "El dashboard y los reportes están disponibles para administradores y asesores. Como cliente puedo ayudarte con el catálogo, servicios, contacto u horarios.";
    }
    return "El Dashboard muestra productos en catálogo, stock agotado, citas por estado y efectividad. Puedes revisar el detalle en cada tarjeta.";
  }
  return null; // Indica que no sabe -> caerá al fallback local
}

/**
 * Respuesta local (FAQ) que respeta el rol del usuario.
 */
function generarRespuestaLocal(entrada, rol) {
  const t = normalizar(entrada);

  if (coincide(t, "garantia")) {
    return "Los equipos nuevos tienen 12 meses de garantía por defectos de fábrica; el servicio técnico cubre 30 días.";
  }
  if (coincide(t, "envio", "delivery", "reparto")) {
    return "Enviamos en Lima en 24-48 horas y a provincias en 3-5 días hábiles.";
  }
  if (coincide(t, "devolucion", "reembolso")) {
    return "Puedes pedir cambio o devolución dentro de 7 días con boleta y el producto sin uso.";
  }
  if (coincide(t, "pago", "yape", "plin", "tarjeta", "transferencia", "cuotas")) {
    return "Aceptamos efectivo, transferencia, Yape/Plin y tarjetas. Consulta cuotas en la sección de contacto.";
  }
  if (coincide(t, "cotizacion", "cotizar")) {
    return "Para cotizar, indícame el producto o servicio que necesitas y te orientaré; también puedes agendar una cita.";
  }
  if (/(cita|agenda|reserva|turno)/.test(t)) {
    if (!/admin/.test(rol) && !/asesor/.test(rol)) {
      return "Para agendar citas, por favor inicia sesión como cliente o asesor.";
    }
    return "Puedes agendar una cita desde la sección Citas del panel.";
  }
  // --- NUEVO: Consultas de modelo/producto específico ---
  const modeloExtraido = extraerModelo(t);
  if (modeloExtraido) {
    return construrarInfoProducto(modeloExtraido, rol);
  }
  if (esTemaProductos(t)) {
    return "Revisa el catálogo completo en la sección Catálogo del panel para ver productos, precios y stock.";
  }
  if (coincide(t, "usuario", "cliente", "asesor", "personal")) {
    if (!/admin/.test(rol)) {
      return "Solo el administrador puede consultar el total de usuarios. Puedo ayudarte con el catálogo, servicios, contacto u horarios.";
    }
    return "Hay usuarios registrados. Puedes verlos en la sección Usuarios del panel.";
  }
  if (coincide(t, "horario", "atencion", "abierto", "abren", "cierran")) {
    return "Atendemos de lunes a viernes de 8:00 a 18:00 y sábados de 9:00 a 13:00.";
  }
  if (coincide(t, "contacto", "whatsapp", "telefono", "correo", "email")) {
    return "Puedes escribirnos al WhatsApp +51 924 009 439 o a ventas@servitec.pe.";
  }
  if (coincide(t, "servicio", "mantenimiento", "reparacion", "soporte", "tecnico")) {
    return "Ofrecemos mantenimiento preventivo, reparación de hardware y optimización de equipos. Agenda una cita desde la sección Citas.";
  }
  if (coincide(t, "reporte", "estadistica", "resumen", "dashboard", "metrica", "efectividad")) {
    if (!/admin/.test(rol) && !/asesor/.test(rol)) {
      return "El dashboard y los reportes están disponibles para administradores y asesores. Como cliente puedo ayudarte con el catálogo, servicios, contacto u horarios.";
    }
    return "El Dashboard muestra productos en catálogo, stock agotado, citas por estado y efectividad. Puedes revisar el detalle en cada tarjeta.";
  }
  if (esSaludo(t)) {
    return "Hola. Soy el asistente de SERVITEC. Pregúntame por el catálogo, citas, usuarios, contacto u horarios.";
  }
  // --- NUEVO: Extraer y mostrar información de producto/modelo ---
  const modeloExtraido = extraerModelo(t);
  if (modeloExtraido) {
    return construrarInfoProducto(modeloExtraido, rol);
  }
  return "Solo tengo datos de SERVITEC: catálogo, citas, usuarios, contacto y horarios. ¿Sobre cuál consultas?";
}

/* ============================================================
   NUEVAS FUNCIÓN: extraerModelo
   Extrae el nombre de producto/modelo de una consulta del usuario.
   Busca tokens clave como laptop, pc, componente, etc.
   ============================================================ */

function extraerModelo(entrada) {
  const t = normalizar(entrada);
  // Tokens que indican que hay un modelo solicitado
  const tokensModelo = [
    "laptop", "portatil", "computadora", "pc", "componente",
    "memoria", "ram", "disco", "ssd", "hdd", "placa",
    "monitor", "teclado", "mouse", "gamer", "hardware"
  ];

  // Tokens de consulta (qué tal, precio, etc.)
  const tokensConsulta = [
    "cuanto cuesta", "cuanto vale", "precio", "recomienda", "recomendacion",
    "sugiere", "sugerencia", "mejores", "mejor", "alternativa"
  ];

  // Si la pregunta es SOLO sobre precio/Stock, no extraer modelo
  if (tokensConsulta.some(tok => t.includes(tok)) && t.split().length > 3) {
    // Pregunta compleja como "hasta S/ 2000" o "recomienda laptop gamer"
    // Revisar si hay un modelo específico mencionado al final
    const palabras = t.split(" ");
    // Buscar palabra que sea un modelo candidato
    for (const palabra of palabras) {
      if (tokensModelo.includes(palabra) && palabra.length > 2) {
        // Verificar que no sea parte de una frase de presupuesto
        if (!/hasta|menos|maxim|presupuesto/.test(t)) {
          return palabra;
        }
      }
    }
    return null;
  }

  // Si pregunta por un modelo específico ("dame info de laptop X")
  for (const token of tokensModelo) {
    if (t.includes(token)) {
      // Obtener la palabra siguiente o la frase alrededor
      const idx = t.indexOf(token);
      if (idx >= 0) {
        // Tomar hasta 3 palabras después del token
        const despues = t.substring(idx + token.length).trim().split(" ").slice(0, 3).join(" ");
        if (despues.length > 0 && despues.length < 50) {
          return token + (despues ? " " + despues : "");
        }
        return token;
      }
    }
  }
  return null;
}

/* ============================================================
   NUEVA FUNCIÓN: construrarInfoProducto
   Construye una respuesta con la información del producto y recomendaciones.
   Usa el rol para filtrar qué datos mostrar.
   ============================================================ */

function construrarInfoProducto(modelo, rol) {
  // Normalizar el nombre del modelo para buscar
  const modeloNorm = normalizar(modelo);
  // Quitar el token del modelo para dejar solo el nombre
  const nombreProducto = modeloNorm.replace(/laptop|portatil|computadora|pc|componente|memoria|ram|disco|ssd|hdd|placa|monitor|teclado|mouse|gamer|hardware/, "").trim();

  // Respuesta base
  let respuesta = "";

  if (nombreProducto) {
    // Pregunta genérica sobre categoría
    respuesta = `SERVITEC trabaja con ${CONOCIMIENTO.productos}. `;
    if (/laptop|portatil/.test(modeloNorm)) {
      respuesta += "Nuestras laptops gamer y PC armadas incluyen configuraciones con procesadores Intel Core i5/i7, tarjetas gráficas NVIDIA/AMD, y opciones de memoria RAM de 8GB a 32GB.";
    } else if (/componente|memoria|ram/.test(modeloNorm)) {
      respuesta += "Contamos con memorias DDR4/DDR5, discos SSD NVMe de 240GB a 2TB y placas base compatibles con las principales marcas.";
    } else if (/monitor|teclado|mouse/.test(modeloNorm)) {
      respuesta += "Disponemos de accesorios para gaming y oficina: monitores de 21 a 32 pulgadas, teclados mecánicos y mice ergonómicos.";
    } else {
      respuesta += `Contamos con ${nombreProducto} en nuestro catálogo disponible.`;
    }
  } else {
    // Consulta general de catálogo
    respuesta = `En SERVITEC trabajamos con ${CONOCIMIENTO.productos}. Puedes revisar el inventario completo en la sección Catálogo del panel.`;
  }

  // Agregar sugerencia de catálogo si el usuario tiene rol de admin/asesor
  if (/admin/.test(rol) || /asesor/.test(rol)) {
    respuesta += " \n\nTe recomiendo revisar el catálogo completo para ver ofertas actuales y productos con stock disponible.";
  }

  return respuesta;
}

/** Helper simple para reemplir la función coincide del ChatService */
function coincide(texto, ...claves) {
  for (const clave of claves) {
    if (texto.includes(clave)) return true;
  }
  return false;
}

function esTemaProductos(entrada) {
  const t = normalizar(entrada);
  return coincide(t, "producto", "catalogo", "stock", "inventario", "agotado", "precio",
      "cuanto cuesta", "cuanto vale", "recomienda", "recomendacion", "sugiere", "sugerencia",
      "comprar", "laptop", "portatil", "computadora", "componente", "memoria", "ram",
      "disco", "ssd", "hdd", "placa", "monitor", "teclado", "mouse", "gamer", "hardware")
      || coincide(t, "pc");
}

function esSaludo(entrada) {
  const t = normalizar(entrada)
          .replaceAll("[^a-z0-9\\s]", " ")
          .replaceAll("\\s+", " ")
          .trim();
  if (t.isEmpty() || t.length > 40) {
    return false;
  }
  return t.matches("^(hola|buenas|buenos|dias|tardes|noches|hey|saludos|que|tal|como|estas|esta)"
          + "( (hola|buenas|buenos|dias|tardes|noches|hey|saludos|que|tal|como|estas|esta))*$");
}

const CHATBOT_ROLE = "admin"; // Se sobreescribe desde el JWT si está disponible

function obtenerRolDesdeContexto() {
  // Prioridad: token JWT en localStorage > rol por defecto "admin"
  try {
    const token = localStorage.getItem("token");
    if (token) {
      // Decodificar JWT simple para obtener el claim "rol" (sin librería externa)
      const payloadBase64 = token.split(".")[1];
      if (payloadBase64) {
        const payload = JSON.parse(atob(payloadBase64));
        if (payload.rol && payload.rol.trim()) {
          return payload.rol.trim().toLowerCase();
        }
      }
    }
  } catch (e) {
    console.warn("No se pudo decodificar el token para obtener el rol:", e);
  }
  return CHATBOT_ROLE.toLowerCase();
}

const Chatbot = () => {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState([MENSAJE_INICIAL]);
  const [texto, setTexto] = useState("");
  const [escribiendo, setEscribiendo] = useState(false);
  const [rolChat, setRolChat] = useState(obtenerRolDesdeContexto());
  const listaRef = useRef(null);
  const temporizadorRef = useRef(null);
  const entradaRef = useRef(null);

  // Sincronizar rol desde el token JWT cuando cambie (login/logout en otra pestaña)
  useEffect(() => {
    const alCambiarToken = (evento) => {
      if (evento.key === "token") {
        const nuevoRol = obtenerRolDesdeContexto();
        setRolChat(nuevoRol);
      }
    };
    window.addEventListener("storage", alCambiarToken);
    return () => window.removeEventListener("storage", alCambiarToken);
  }, []);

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
  }, [rolChat]);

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
  }, [mensajes, rolChat]);

  // Desplazar al último mensaje
  useEffect(() => {
    if (listaRef.current) {
      listaRef.current.scrollTop = listaRef.current.scrollHeight;
    }
  }, [mensajes, escribiendo, abierto, rolChat]);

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

    try {
      // El backend responde con datos reales del sistema (DeepSeek + contexto por rol).
      const { data } = await api.post("/api/chat/mensaje", {
        mensaje: limpio,
      });
      let respuesta;
      if (typeof data?.respuesta === "string" && data.respuesta.trim()) {
        respuesta = data.respuesta.trim();
      } else {
        // Fallback a respuesta local que respeta el rol
        respuesta = generarRespuestaLocal(limpio, rolChat);
      }

      setMensajes((prev) => [
        ...prev,
        { id: `b-${marca}`, role: "bot", text: respuesta },
      ]);
    } catch (error) {
      // Si la API no está disponible, se conserva una respuesta local breve que respeta el rol.
      const respuesta = generarRespuestaLocal(limpio, rolChat);
      setMensajes((prev) => [
        ...prev,
        { id: `b-${marca}`, role: "bot", text: respuesta },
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