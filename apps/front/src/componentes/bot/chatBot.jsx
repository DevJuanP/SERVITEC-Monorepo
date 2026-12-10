import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../servicios/api";
import "./chatBot.css";

/* ============================================================
   Chatbot de SERVITEC
   - Conversa con el backend (DeepSeek + datos reales).
   - Historial persistente por usuario (JWT).
   - Muestra recomendaciones como tarjetas.
   ============================================================ */

const MENSAJE_INICIAL =
  "Hola. Soy el asistente de SERVITEC. Puedo ayudarte con el catálogo, recomendaciones, citas, servicios, contacto y horarios. ¿En qué puedo ayudarte?";

const crearInicial = () => ({
  id: "inicial",
  role: "bot",
  text: MENSAJE_INICIAL,
  recomendaciones: [],
});

const normalizarRol = (rol) =>
  String(rol ?? "").toLowerCase() === "user" ? "user" : "bot";

const formatearPrecio = (valor) => {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return "";
  return numero.toLocaleString("es-PE", {
    style: "currency",
    currency: "PEN",
    maximumFractionDigits: 2,
  });
};

const haySesion = () => Boolean(localStorage.getItem("token"));

const Chatbot = () => {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState([crearInicial()]);
  const [texto, setTexto] = useState("");
  const [escribiendo, setEscribiendo] = useState(false);
  const [cargandoHistorial, setCargandoHistorial] = useState(false);
  const [requiereLogin, setRequiereLogin] = useState(false);
  const inputRef = useRef(null);
  const listaRef = useRef(null);

  // Carga el historial guardado en la base de datos (por JWT).
  const cargarHistorial = useCallback(async () => {
    if (!haySesion()) {
      setRequiereLogin(true);
      setMensajes([crearInicial()]);
      return;
    }

    setCargandoHistorial(true);
    try {
      const { data } = await api.get("/api/chat/historial");
      const historial = Array.isArray(data) ? data : [];
      if (historial.length === 0) {
        setMensajes([crearInicial()]);
      } else {
        setMensajes(
          historial.map((m) => ({
            id: m.id ?? `${m.rol}-${m.creadoEn ?? Date.now()}`,
            role: normalizarRol(m.rol),
            text: m.contenido ?? "",
            recomendaciones: [],
          })),
        );
      }
      setRequiereLogin(false);
    } catch (error) {
      if (error?.response?.status === 401) {
        setRequiereLogin(true);
        setMensajes([crearInicial()]);
      }
    } finally {
      setCargandoHistorial(false);
    }
  }, []);

  // Al abrir el chat se refresca el historial desde el backend.
  useEffect(() => {
    if (abierto) {
      cargarHistorial();
    }
  }, [abierto, cargarHistorial]);

  // Mantiene el historial alineado si cambia la sesión (login/logout en otra pestaña).
  useEffect(() => {
    const alCambiarStorage = (evento) => {
      if (evento.key === "token") {
        cargarHistorial();
      }
    };
    window.addEventListener("storage", alCambiarStorage);
    return () => window.removeEventListener("storage", alCambiarStorage);
  }, [cargarHistorial]);

  // Desplaza al último mensaje.
  useEffect(() => {
    if (listaRef.current) {
      listaRef.current.scrollTop = listaRef.current.scrollHeight;
    }
  }, [mensajes, escribiendo, abierto]);

  // Enfoca el campo al abrir.
  useEffect(() => {
    if (abierto && inputRef.current && !requiereLogin) {
      inputRef.current.focus();
    }
  }, [abierto, requiereLogin]);

  const enviar = async () => {
    const limpio = texto.trim();
    if (!limpio || escribiendo) return;

    if (!haySesion()) {
      setRequiereLogin(true);
      return;
    }

    const marca = Date.now();
    setMensajes((prev) => [
      ...prev,
      { id: `u-${marca}`, role: "user", text: limpio, recomendaciones: [] },
    ]);
    setTexto("");
    setEscribiendo(true);

    try {
      // El JWT viaja automáticamente en el interceptor de axios.
      const { data } = await api.post("/api/chat/mensaje", { mensaje: limpio });
      setMensajes((prev) => [
        ...prev,
        {
          id: `b-${marca}`,
          role: "bot",
          text: data?.respuesta || "No obtuve respuesta del asistente.",
          recomendaciones: Array.isArray(data?.recomendaciones)
            ? data.recomendaciones
            : [],
        },
      ]);
    } catch (error) {
      const status = error?.response?.status;
      const mensajeError =
        status === 401
          ? "Tu sesión expiró. Inicia sesión para continuar y guardar tu historial."
          : status === 403
            ? "No tienes permisos para usar el asistente."
            : "No pude conectar con el asistente. Inténtalo de nuevo.";
      if (status === 401) {
        setRequiereLogin(true);
      }
      setMensajes((prev) => [
        ...prev,
        { id: `e-${marca}`, role: "bot", text: mensajeError, recomendaciones: [] },
      ]);
    } finally {
      setEscribiendo(false);
    }
  };

  const manejarTecla = (evento) => {
    if (evento.key === "Enter" && !evento.shiftKey) {
      evento.preventDefault();
      enviar();
    }
  };

  const limpiarHistorial = async () => {
    try {
      if (haySesion()) {
        await api.delete("/api/chat/historial");
      }
    } catch {
      // Si falla el backend, igual se limpia la vista local.
    }
    setMensajes([crearInicial()]);
  };

  // Si hay recomendaciones, las viñetas del texto se muestran como tarjetas.
  const lineasVisibles = (msg) => {
    const lineas = String(msg.text ?? "").split("\n");
    const quitarVineta =
      Array.isArray(msg.recomendaciones) && msg.recomendaciones.length > 0;
    return lineas
      .map((linea) => linea.trim())
      .filter((linea) => linea.length > 0)
      .filter((linea) => !(quitarVineta && linea.startsWith("• ")));
  };

  return (
    <>
      {abierto && (
        <section className="chatbot-panel" aria-label="Asistente virtual SERVITEC">
          <header className="chatbot-panel__cabecera">
            <div className="chatbot-panel__identidad">
              <span className="chatbot-panel__avatar" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.5 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
              </span>
              <div className="chatbot-panel__titulo">
                <strong>Asistente SERVITEC</strong>
                <span>Catálogo y soporte con IA</span>
              </div>
            </div>
            <div className="chatbot-panel__acciones">
              <button
                type="button"
                className="chatbot-panel__boton"
                onClick={limpiarHistorial}
                title="Borrar historial"
                aria-label="Borrar historial"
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

          <div className="chatbot-panel__mensajes" ref={listaRef} aria-live="polite">
            {cargandoHistorial && (
              <p className="chatbot-panel__cargando">Cargando tu conversación…</p>
            )}

            {!cargandoHistorial &&
              mensajes.map((msg) => (
                <div
                  key={msg.id}
                  className={`chatbot-mensaje chatbot-mensaje--${msg.role}`}
                >
                  <span className="chatbot-mensaje__autor">
                    {msg.role === "bot" ? "SERVITEC" : "Tú"}
                  </span>
                  <div className="chatbot-mensaje__burbuja">
                    {lineasVisibles(msg).map((linea, indice) => (
                      <p key={indice}>{linea}</p>
                    ))}

                    {Array.isArray(msg.recomendaciones) &&
                      msg.recomendaciones.length > 0 && (
                        <div className="chatbot-recos">
                          {msg.recomendaciones.map((reco) => (
                            <article
                              key={reco.id ?? reco.nombre}
                              className="chatbot-reco"
                            >
                              <div className="chatbot-reco__cabecera">
                                <strong>{reco.nombre}</strong>
                                <span className="chatbot-reco__precio">
                                  {formatearPrecio(reco.precio)}
                                </span>
                              </div>
                              <div className="chatbot-reco__meta">
                                <span className="chatbot-reco__cat">
                                  {reco.categoria}
                                </span>
                                <span
                                  className={
                                    Number(reco.stock) <= 3
                                      ? "chatbot-reco__stock chatbot-reco__stock--bajo"
                                      : "chatbot-reco__stock"
                                  }
                                >
                                  {reco.stock} en stock
                                </span>
                              </div>
                              {reco.motivo && (
                                <p className="chatbot-reco__motivo">{reco.motivo}</p>
                              )}
                            </article>
                          ))}
                        </div>
                      )}
                  </div>
                </div>
              ))}

            {escribiendo && (
              <div className="chatbot-mensaje chatbot-mensaje--bot">
                <span className="chatbot-mensaje__autor">SERVITEC</span>
                <div className="chatbot-mensaje__burbuja chatbot-mensaje__burbuja--escribiendo">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
          </div>

          {requiereLogin ? (
            <div className="chatbot-login">
              <p>Inicia sesión para conversar y guardar tu historial.</p>
              <Link
                to="/login"
                className="chatbot-login__boton"
                onClick={() => setAbierto(false)}
              >
                Iniciar sesión
              </Link>
            </div>
          ) : (
            <div className="chatbot-panel__entrada">
              <input
                ref={inputRef}
                type="text"
                value={texto}
                onChange={(evento) => setTexto(evento.target.value)}
                onKeyDown={manejarTecla}
                placeholder="Pregunta por productos, precios o citas…"
                aria-label="Mensaje para el asistente"
                className="chatbot-panel__input"
              />
              <button
                type="button"
                onClick={enviar}
                disabled={!texto.trim() || escribiendo}
                className="chatbot-panel__enviar"
                aria-label="Enviar mensaje"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              </button>
            </div>
          )}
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
