import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { citasService } from "../../servicios/citas";
import Modal from "../../components/Modal";
import ConfirmDialog from "../../components/ConfirmDialog";
import EstadoBadge from "../../components/EstadoBadge";
import PageHeader from "../../components/PageHeader";
import { toast } from "react-toastify";
import "./Citas.css";

/* ============================================================
   Agenda de citas — dashboard
   Datos: GET /api/cita (admin) y GET /api/cita?asesorId=… (asesor)
   Las métricas, la búsqueda y el filtro de estado se calculan
   sobre la lista completa, sin peticiones extra.
   ============================================================ */

const ESTADOS = [
  { valor: "Pendiente", etiqueta: "Pendientes", clase: "pendiente" },
  { valor: "Aprobada", etiqueta: "Aprobadas", clase: "aprobada" },
  { valor: "Realizada", etiqueta: "Realizadas", clase: "realizada" },
  { valor: "Cancelada", etiqueta: "Canceladas", clase: "cancelada" },
];

const ICONOS = {
  pendiente: (
    <>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 14" />
    </>
  ),
  aprobada: (
    <>
      <path d="M20 6 9 17l-5-5" />
    </>
  ),
  realizada: (
    <>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </>
  ),
  cancelada: (
    <>
      <circle cx="12" cy="12" r="9" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </>
  ),
  aprobar: (
    <>
      <path d="M20 6 9 17l-5-5" />
    </>
  ),
  concluir: (
    <>
      <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
      <line x1="4" y1="22" x2="4" y2="15" />
    </>
  ),
  cancelar: (
    <>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </>
  ),
  buscar: (
    <>
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16.65" y2="16.65" />
    </>
  ),
  calendario: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </>
  ),
  mas: (
    <>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </>
  ),
  refrescar: (
    <>
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </>
  ),
};

function Icono({ name, className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONOS[name]}
    </svg>
  );
}

const iniciales = (nombre) => {
  if (!nombre) return "?";
  const partes = nombre.trim().split(/\s+/);
  if (partes.length === 1) return partes[0].charAt(0).toUpperCase();
  return (partes[0].charAt(0) + partes[partes.length - 1].charAt(0)).toUpperCase();
};

const formatearFecha = (fechaUTC) => {
  if (!fechaUTC) return "—";
  return new Date(fechaUTC).toLocaleString("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/Lima",
  });
};

const partesFecha = (fechaUTC) => {
  if (!fechaUTC) return { dia: "—", hora: "" };
  const d = new Date(fechaUTC);
  const dia = d.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    timeZone: "America/Lima",
  });
  const hora = d.toLocaleTimeString("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/Lima",
  });
  return { dia, hora };
};

const normalizar = (t) => (t || "").toString().toLowerCase().trim();

const Citas = () => {
  const { usuario, isAdmin } = useAuth();

  const [citasBase, setCitasBase] = useState([]);
  const [asesores, setAsesores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);

  const [filtros, setFiltros] = useState({ asesorId: "", estado: "" });
  const [busqueda, setBusqueda] = useState("");

  const [modalDetalle, setModalDetalle] = useState(null);
  const [confirmarAccion, setConfirmarAccion] = useState(null);
  const [observacion, setObservacion] = useState("");
  const [procesando, setProcesando] = useState(false);

  const cargarCitas = useCallback(async () => {
    setCargando(true);
    setError(false);
    try {
      const params = {};
      if (!isAdmin) params.asesorId = usuario._id;

      const data = await citasService.listar(params);
      const lista = Array.isArray(data) ? data : [];
      lista.sort((a, b) => new Date(a.fechaCita) - new Date(b.fechaCita));
      setCitasBase(lista);
    } catch (err) {
      console.error("Error cargando citas:", err);
      setError(true);
      toast.error("No se pudo cargar la agenda");
    } finally {
      setCargando(false);
    }
  }, [isAdmin, usuario?._id]);

  const cargarAsesores = useCallback(async () => {
    try {
      const data = await citasService.obtenerAsesores();
      setAsesores(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error cargando asesores:", err);
    }
  }, []);

  useEffect(() => {
    cargarCitas();
    cargarAsesores();
  }, [cargarCitas, cargarAsesores]);

  /* ---------- Métricas (siempre sobre la lista completa) ---------- */
  const metricas = useMemo(() => {
    const base = { Pendiente: 0, Aprobada: 0, Realizada: 0, Cancelada: 0 };
    citasBase.forEach((c) => {
      if (base[c.estado] !== undefined) base[c.estado] += 1;
    });
    return base;
  }, [citasBase]);

  const total = citasBase.length;

  /* ---------- Filtrado local ---------- */
  const citasVisibles = useMemo(() => {
    const termino = normalizar(busqueda);
    return citasBase.filter((c) => {
      if (filtros.estado && c.estado !== filtros.estado) return false;
      if (filtros.asesorId && String(c.asesor?._id) !== String(filtros.asesorId)) return false;
      if (!termino) return true;
      return (
        normalizar(c.cliente?.nombre).includes(termino) ||
        normalizar(c.asesor?.nombre).includes(termino) ||
        normalizar(c.tipoCita?.type).includes(termino) ||
        normalizar(c.descripcion).includes(termino)
      );
    });
  }, [citasBase, filtros, busqueda]);

  const hayFiltros = !!(filtros.estado || filtros.asesorId || busqueda);

  const limpiarFiltros = () => {
    setFiltros({ asesorId: "", estado: "" });
    setBusqueda("");
  };

  /* ---------- Permisos por cita ---------- */
  const esSuya = (cita) => isAdmin || String(cita.asesor?._id) === String(usuario?._id);
  const puedeAprobar = (c) => c.estado === "Pendiente" && esSuya(c);
  const puedeCompletar = (c) => c.estado === "Aprobada" && esSuya(c);
  const puedeCancelar = (c) =>
    (c.estado === "Pendiente" || c.estado === "Aprobada") && esSuya(c);

  const handleAccion = (tipo, cita) => {
    if (tipo === "completar") {
      setModalDetalle({ tipo, cita });
      setObservacion("");
      return;
    }
    setConfirmarAccion({ tipo, cita });
  };

  const ejecutarAccion = async () => {
    const actual = confirmarAccion || modalDetalle;
    if (!actual) return;

    setProcesando(true);
    try {
      const { tipo, cita } = actual;
      if (tipo === "aprobar") {
        await citasService.aprobar(cita._id);
        toast.success("Cita aprobada");
      } else if (tipo === "cancelar") {
        await citasService.cancelar(cita._id);
        toast.success("Cita cancelada");
      } else if (tipo === "completar") {
        if (!observacion.trim()) {
          toast.error("La observación es obligatoria para concluir la cita");
          setProcesando(false);
          return;
        }
        await citasService.completar(cita._id, observacion.trim());
        toast.success("Cita concluida");
      }

      setConfirmarAccion(null);
      setModalDetalle(null);
      setObservacion("");
      await cargarCitas();
    } catch (err) {
      console.error("Error en la acción:", err);
      toast.error(err.response?.data?.error || "No se pudo realizar la acción");
    } finally {
      setProcesando(false);
    }
  };

  const asesoresFiltrados = isAdmin
    ? asesores
    : asesores.filter((a) => String(a._id) === String(usuario?._id));

  /* ---------- Render ---------- */
  if (cargando) {
    return (
      <div className="agenda">
        <PageHeader title="Agenda de citas" subtitle="Cargando información…" />
        <div className="agenda-kpis">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="agenda-skeleton agenda-skeleton--kpi" />
          ))}
        </div>
        <div className="agenda-skeleton agenda-skeleton--tabla" />
      </div>
    );
  }

  return (
    <div className="agenda">
      {/* ---------- Cabecera ---------- */}
      <PageHeader
        title="Agenda de citas"
        subtitle={
          isAdmin
            ? "Todas las citas registradas en el sistema."
            : "Las citas asignadas a tu agenda."
        }
      >
        <button
          type="button"
          className="agenda-btn agenda-btn--ghost"
          onClick={cargarCitas}
          title="Actualizar"
        >
          <Icono name="refrescar" />
          Actualizar
        </button>
        {isAdmin && (
          <Link to="/citas/nueva" className="agenda-btn agenda-btn--primary">
            <Icono name="mas" />
            Nueva cita
          </Link>
        )}
      </PageHeader>

      {/* ---------- KPIs ---------- */}
      <section className="agenda-kpis" aria-label="Resumen de citas">
        <button
          type="button"
          className={`agenda-kpi agenda-kpi--total ${!filtros.estado ? "es-activo" : ""}`}
          onClick={() => setFiltros((p) => ({ ...p, estado: "" }))}
        >
          <span className="agenda-kpi__icono">
            <Icono name="calendario" />
          </span>
          <span className="agenda-kpi__texto">
            <strong>{total}</strong>
            <span>Total de citas</span>
          </span>
        </button>

        {ESTADOS.map((e) => (
          <button
            key={e.valor}
            type="button"
            className={`agenda-kpi agenda-kpi--${e.clase} ${
              filtros.estado === e.valor ? "es-activo" : ""
            }`}
            onClick={() =>
              setFiltros((p) => ({ ...p, estado: p.estado === e.valor ? "" : e.valor }))
            }
            aria-pressed={filtros.estado === e.valor}
          >
            <span className="agenda-kpi__icono">
              <Icono name={e.clase} />
            </span>
            <span className="agenda-kpi__texto">
              <strong>{metricas[e.valor]}</strong>
              <span>{e.etiqueta}</span>
            </span>
          </button>
        ))}
      </section>

      {/* ---------- Barra de filtros ---------- */}
      <section className="agenda-barra">
        <div className="agenda-buscador">
          <Icono name="buscar" className="agenda-buscador__icono" />
          <input
            type="search"
            placeholder="Buscar por cliente, asesor o tipo…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar citas"
          />
        </div>

        <div className="agenda-filtros">
          <label className="agenda-select">
            <span>Asesor</span>
            <select
              value={filtros.asesorId}
              onChange={(e) => setFiltros((p) => ({ ...p, asesorId: e.target.value }))}
              disabled={!isAdmin}
            >
              <option value="">Todos</option>
              {asesoresFiltrados.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.nombre}
                </option>
              ))}
            </select>
          </label>

          <label className="agenda-select">
            <span>Estado</span>
            <select
              value={filtros.estado}
              onChange={(e) => setFiltros((p) => ({ ...p, estado: e.target.value }))}
            >
              <option value="">Todos</option>
              {ESTADOS.map((e) => (
                <option key={e.valor} value={e.valor}>
                  {e.etiqueta}
                </option>
              ))}
            </select>
          </label>

          {hayFiltros && (
            <button type="button" className="agenda-btn agenda-btn--ghost" onClick={limpiarFiltros}>
              Limpiar
            </button>
          )}
        </div>
      </section>

      {/* ---------- Tabla ---------- */}
      <section className="agenda-panel">
        <div className="agenda-panel__cabecera">
          <h3>
            {filtros.estado || hayFiltros ? "Resultados" : "Todas las citas"}
            <span className="agenda-panel__contador">{citasVisibles.length}</span>
          </h3>
        </div>

        {error ? (
          <div className="agenda-estado">
            <div className="agenda-estado__icono">⚠️</div>
            <h4>No se pudo cargar la agenda</h4>
            <p>Revisa la conexión con el servidor e inténtalo de nuevo.</p>
            <button type="button" className="agenda-btn agenda-btn--primary" onClick={cargarCitas}>
              Reintentar
            </button>
          </div>
        ) : citasVisibles.length === 0 ? (
          <div className="agenda-estado">
            <div className="agenda-estado__icono">📅</div>
            <h4>{hayFiltros ? "Sin coincidencias" : "Aún no hay citas"}</h4>
            <p>
              {hayFiltros
                ? "Ninguna cita coincide con los filtros aplicados."
                : "Cuando un cliente agende una cita aparecerá aquí."}
            </p>
            {hayFiltros && (
              <button type="button" className="agenda-btn agenda-btn--ghost" onClick={limpiarFiltros}>
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="agenda-tabla-wrapper">
            <table className="agenda-tabla">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Asesor</th>
                  <th>Tipo</th>
                  <th>Estado</th>
                  <th className="agenda-col-acciones">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {citasVisibles.map((cita) => {
                  const { dia, hora } = partesFecha(cita.fechaCita);
                  const acciones = [];

                  if (puedeAprobar(cita)) {
                    acciones.push(
                      <button
                        key="aprobar"
                        type="button"
                        className="agenda-accion agenda-accion--aprobar"
                        onClick={() => handleAccion("aprobar", cita)}
                        disabled={procesando}
                        title="Aprobar cita"
                        aria-label={`Aprobar cita de ${cita.cliente?.nombre || "cliente"}`}
                      >
                        <Icono name="aprobar" />
                      </button>,
                    );
                  }
                  if (puedeCompletar(cita)) {
                    acciones.push(
                      <button
                        key="completar"
                        type="button"
                        className="agenda-accion agenda-accion--concluir"
                        onClick={() => handleAccion("completar", cita)}
                        disabled={procesando}
                        title="Concluir cita"
                        aria-label={`Concluir cita de ${cita.cliente?.nombre || "cliente"}`}
                      >
                        <Icono name="concluir" />
                      </button>,
                    );
                  }
                  if (puedeCancelar(cita)) {
                    acciones.push(
                      <button
                        key="cancelar"
                        type="button"
                        className="agenda-accion agenda-accion--cancelar"
                        onClick={() => handleAccion("cancelar", cita)}
                        disabled={procesando}
                        title="Cancelar cita"
                        aria-label={`Cancelar cita de ${cita.cliente?.nombre || "cliente"}`}
                      >
                        <Icono name="cancelar" />
                      </button>,
                    );
                  }

                  return (
                    <tr key={cita._id}>
                      <td>
                        <div className="agenda-fecha">
                          <span className="agenda-fecha__dia">{dia}</span>
                          <span className="agenda-fecha__hora">{hora}</span>
                        </div>
                      </td>

                      <td>
                        <div className="agenda-persona">
                          <span className="agenda-avatar">
                            {iniciales(cita.cliente?.nombre)}
                          </span>
                          <div className="agenda-persona__datos">
                            <span className="agenda-persona__nombre">
                              {cita.cliente?.nombre || "—"}
                            </span>
                            {cita.cliente?.correo && (
                              <span className="agenda-persona__detalle">
                                {cita.cliente.correo}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="agenda-texto">{cita.asesor?.nombre || "—"}</span>
                      </td>

                      <td>
                        <span className="agenda-tipo">{cita.tipoCita?.type || "—"}</span>
                      </td>

                      <td>
                        <EstadoBadge estado={cita.estado} size="md" />
                      </td>

                      <td className="agenda-col-acciones">
                        {acciones.length > 0 ? (
                          <div className="agenda-acciones">{acciones}</div>
                        ) : (
                          <span className="agenda-sin-acciones">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ---------- Confirmación ---------- */}
      <ConfirmDialog
        isOpen={!!confirmarAccion}
        onClose={() => setConfirmarAccion(null)}
        onConfirm={ejecutarAccion}
        title={confirmarAccion?.tipo === "aprobar" ? "Aprobar cita" : "Cancelar cita"}
        message={
          confirmarAccion?.tipo === "aprobar"
            ? `¿Aprobar la cita de ${confirmarAccion?.cita?.cliente?.nombre || "este cliente"} para el ${formatearFecha(confirmarAccion?.cita?.fechaCita)}?`
            : `¿Cancelar la cita de ${confirmarAccion?.cita?.cliente?.nombre || "este cliente"}? Esta acción no se puede deshacer.`
        }
        confirmText={confirmarAccion?.tipo === "aprobar" ? "Aprobar" : "Cancelar cita"}
        variant={confirmarAccion?.tipo === "aprobar" ? "primary" : "danger"}
        loading={procesando}
      />

      {/* ---------- Concluir ---------- */}
      <Modal
        isOpen={!!modalDetalle}
        onClose={() => {
          setModalDetalle(null);
          setObservacion("");
        }}
        title="Concluir cita"
        size="md"
      >
        <div className="agenda-modal">
          <p className="agenda-modal__resumen">
            Cita de <strong>{modalDetalle?.cita?.cliente?.nombre || "—"}</strong> para el{" "}
            <strong>{formatearFecha(modalDetalle?.cita?.fechaCita)}</strong>
          </p>

          <div className="agenda-campo">
            <label htmlFor="observacion">Observación *</label>
            <textarea
              id="observacion"
              value={observacion}
              onChange={(e) => setObservacion(e.target.value)}
              placeholder="Describe el trabajo realizado, diagnóstico o resultado."
              rows={4}
              required
              disabled={procesando}
            />
            <span className="agenda-ayuda">
              La observación es obligatoria para concluir la cita.
            </span>
          </div>

          <div className="agenda-modal__acciones">
            <button
              type="button"
              className="agenda-btn agenda-btn--ghost"
              onClick={() => {
                setModalDetalle(null);
                setObservacion("");
              }}
              disabled={procesando}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="agenda-btn agenda-btn--primary"
              onClick={ejecutarAccion}
              disabled={procesando}
            >
              {procesando ? "Concluyendo…" : "Concluir cita"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Citas;
