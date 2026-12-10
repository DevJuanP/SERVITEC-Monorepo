import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import api from "../../servicios/api";
import { toast } from "react-toastify";
import PageHeader from "../../components/PageHeader";
import Chatbot from "../../components/Chatbot";
import "./Dashboard.css";

/* ============================================================
   Dashboard
   Admin : GET /api/productos/admin + GET /api/categorias + GET /api/cita
   Asesor: GET /api/cita?asesorId=…
   Las series del gráfico son la actividad real por día de la semana.
   ============================================================ */

const Icon = ({ name, className = "" }) => {
  const paths = {
    capas: (
      <>
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <polyline points="8 12.5 11 15.5 16 9.5" />
      </>
    ),
    usuarios: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    rayo: <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />,
    caja: (
      <>
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.3 7 12 12 20.7 7" />
        <line x1="12" y1="22" x2="12" y2="12" />
      </>
    ),
    flecha: (
      <>
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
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
  };

  return (
    <svg
      className={`icon ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
};

const ESTADOS = [
  { clave: "Pendiente", etiqueta: "Pendientes", color: "#f59e0b" },
  { clave: "Aprobada", etiqueta: "Aprobadas", color: "#8b5cf6" },
  { clave: "Realizada", etiqueta: "Realizadas", color: "#10b981" },
  { clave: "Cancelada", etiqueta: "Canceladas", color: "#cbd5e1" },
];

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

const formatearFecha = (fechaUTC) => {
  if (!fechaUTC) return "—";
  return new Date(fechaUTC).toLocaleString("es-PE", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/Lima",
  });
};

/* Anillo / dona con SVG puro (sin librerías) */
function Dona({ segmentos, total, etiqueta }) {
  const radio = 54;
  const circunferencia = 2 * Math.PI * radio;
  let acumulado = 0;

  return (
    <div className="dona">
      <svg
        viewBox="0 0 140 140"
        className="dona__svg"
        role="img"
        aria-label={`${total} ${etiqueta}`}
      >
        <circle cx="70" cy="70" r={radio} fill="none" stroke="#f1eefb" strokeWidth="16" />
        {segmentos.map((seg) => {
          const fraccion = total > 0 ? seg.valor / total : 0;
          const largo = fraccion * circunferencia;
          const offset = -acumulado * circunferencia;
          acumulado += fraccion;
          if (largo <= 0) return null;
          return (
            <circle
              key={seg.clave}
              cx="70"
              cy="70"
              r={radio}
              fill="none"
              stroke={seg.color}
              strokeWidth="16"
              strokeDasharray={`${largo} ${circunferencia - largo}`}
              strokeDashoffset={offset}
              strokeLinecap="butt"
              transform="rotate(-90 70 70)"
            />
          );
        })}
        <text x="70" y="66" textAnchor="middle" className="dona__total">
          {total}
        </text>
        <text x="70" y="84" textAnchor="middle" className="dona__etiqueta">
          {etiqueta}
        </text>
      </svg>
    </div>
  );
}

const Dashboard = () => {
  const { usuario, isAdmin, isAsesor } = useAuth();
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(false);
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [citas, setCitas] = useState([]);

  const cargar = async () => {
    setCargando(true);
    setError(false);
    try {
      const tareas = [
        api.get("/api/cita", {
          params: isAsesor && !isAdmin ? { asesorId: usuario._id } : {},
        }),
      ];

      if (isAdmin) {
        tareas.push(api.get("/api/productos/admin"), api.get("/api/categorias"));
      }

      const [citasRes, productosRes, categoriasRes] = await Promise.all(tareas);

      setCitas(citasRes.data?.citas || []);
      if (productosRes) setProductos(productosRes.data || []);
      if (categoriasRes) setCategorias(categoriasRes.data?.categorias || []);
    } catch (err) {
      console.error("Error cargando dashboard:", err);
      setError(true);
      toast.error("No se pudo cargar el dashboard");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (usuario) cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usuario, isAdmin, isAsesor]);

  /* ---------- Métricas ---------- */
  const conteoEstados = useMemo(() => {
    const base = { Pendiente: 0, Aprobada: 0, Realizada: 0, Cancelada: 0 };
    citas.forEach((c) => {
      if (base[c.estado] !== undefined) base[c.estado] += 1;
    });
    return base;
  }, [citas]);

  const totalCitas = citas.length;

  const agotados = useMemo(
    () => productos.filter((p) => Number(p.stock) === 0).length,
    [productos],
  );

  const stockBajo = useMemo(
    () => productos.filter((p) => Number(p.stock) > 0 && Number(p.stock) <= 3).length,
    [productos],
  );

  const efectividad = useMemo(() => {
    const validas = totalCitas - conteoEstados.Cancelada;
    if (validas <= 0) return 0;
    return Math.round((conteoEstados.Realizada / validas) * 100);
  }, [totalCitas, conteoEstados]);

  const semanaInfo = useMemo(() => {
    const inicioDeSemana = (fecha) => {
      const d = new Date(fecha);
      d.setHours(0, 0, 0, 0);
      const desplazamiento = (d.getDay() + 6) % 7; // lunes = 0
      d.setDate(d.getDate() - desplazamiento);
      return d;
    };

    const contar = (inicio) => {
      const conteo = new Array(7).fill(0);
      citas.forEach((c) => {
        if (!c.fechaCita) return;
        const dia = new Date(c.fechaCita);
        dia.setHours(0, 0, 0, 0);
        const diff = Math.floor((dia - inicio) / 86400000);
        if (diff >= 0 && diff < 7) conteo[diff] += 1;
      });
      return conteo;
    };

    const estaSemana = inicioDeSemana(new Date());
    let inicio = estaSemana;
    let conteo = contar(estaSemana);
    let esActual = true;

    // Si la semana en curso no tiene citas, se muestra la última semana con actividad.
    if (conteo.every((v) => v === 0) && citas.length > 0) {
      const masReciente = citas.reduce((max, c) =>
        new Date(c.fechaCita) > new Date(max.fechaCita) ? c : max,
      );
      inicio = inicioDeSemana(masReciente.fechaCita);
      conteo = contar(inicio);
      esActual = false;
    }

    return { inicio, conteo, esActual };
  }, [citas]);

  const semana = semanaInfo.conteo;
  const maxSemana = Math.max(...semana, 1);

  const etiquetaSemana = semanaInfo.esActual
    ? "Esta semana"
    : `Semana del ${semanaInfo.inicio.toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "short",
      })}`;

  const proximas = useMemo(
    () =>
      citas
        .filter((c) => c.estado === "Pendiente" || c.estado === "Aprobada")
        .sort((a, b) => new Date(a.fechaCita) - new Date(b.fechaCita))
        .slice(0, 4),
    [citas],
  );

  const categoriasTop = useMemo(() => {
    const mapa = {};
    productos.forEach((p) => {
      const k = p.categoria?.name || "otros";
      mapa[k] = (mapa[k] || 0) + 1;
    });
    const total = productos.length || 1;
    return Object.entries(mapa)
      .map(([nombre, cantidad]) => ({
        nombre,
        cantidad,
        porcentaje: Math.round((cantidad / total) * 100),
      }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 4);
  }, [productos]);

  const puntosProgreso = useMemo(() => {
    const ancho = 560;
    const alto = 170;
    const margen = 16;
    const paso = ancho / 6;
    return semana.map((v, i) => ({
      x: i * paso,
      y: alto - margen - (v / maxSemana) * (alto - margen * 2),
      valor: v,
    }));
  }, [semana, maxSemana]);

  const linea = puntosProgreso.map((p) => `${p.x},${p.y}`).join(" ");
  const area = `0,170 ${linea} 560,170`;

  /* ---------- Render ---------- */
  if (cargando) {
    return (
      <div className="dash">
        <div className="dash-kpis">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="dash-esqueleto dash-esqueleto--kpi" />
          ))}
        </div>
        <div className="dash-esqueleto dash-esqueleto--grafico" />
      </div>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader
          title="Dashboard"
          subtitle="Resumen general del catálogo y la agenda."
        />
        <div className="dash-error">
          <span>⚠️</span>
          <h3>No se pudo cargar el dashboard</h3>
          <p>Revisa la conexión con el servidor e inténtalo otra vez.</p>
          <button type="button" className="dash-btn dash-btn--primary" onClick={cargar}>
            Reintentar
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="dash">
      <PageHeader
        title="Dashboard"
        subtitle="Resumen del catálogo y la agenda de SERVITEC."
      >
        <Link to="/citas" className="dash-btn dash-btn--primary">
          <Icon name="calendario" />
          Ver agenda
        </Link>
      </PageHeader>

      {/* ---------- KPIs ---------- */}
      <section className="dash-kpis">
        <article className="dash-kpi">
          <span className="dash-kpi__icono dash-kpi__icono--violeta">
            <Icon name={isAdmin ? "capas" : "calendario"} />
          </span>
          <div className="dash-kpi__cuerpo">
            <strong>{isAdmin ? productos.length : totalCitas}</strong>
            <span>{isAdmin ? "Productos en catálogo" : "Citas asignadas"}</span>
          </div>
          {isAdmin && (
            <span className="dash-kpi__tendencia dash-kpi__tendencia--ok">
              {categorias.length} categorías
            </span>
          )}
        </article>

        <article className="dash-kpi">
          <span className="dash-kpi__icono dash-kpi__icono--verde">
            <Icon name="check" />
          </span>
          <div className="dash-kpi__cuerpo">
            <strong>{isAdmin ? agotados : conteoEstados.Realizada}</strong>
            <span>{isAdmin ? "Agotados" : "Citas realizadas"}</span>
          </div>
          {isAdmin && stockBajo > 0 && (
            <span className="dash-kpi__tendencia dash-kpi__tendencia--alerta">
              {stockBajo} con stock bajo
            </span>
          )}
        </article>

        <article className="dash-kpi">
          <span className="dash-kpi__icono dash-kpi__icono--azul">
            <Icon name={isAdmin ? "usuarios" : "calendario"} />
          </span>
          <div className="dash-kpi__cuerpo">
            <strong>{totalCitas}</strong>
            <span>Total de citas</span>
          </div>
          <span className="dash-kpi__tendencia">{conteoEstados.Pendiente} pendientes</span>
        </article>

        <article className="dash-kpi">
          <span className="dash-kpi__icono dash-kpi__icono--naranja">
            <Icon name="rayo" />
          </span>
          <div className="dash-kpi__cuerpo">
            <strong>{efectividad}%</strong>
            <span>Efectividad</span>
          </div>
          <span className="dash-kpi__tendencia dash-kpi__tendencia--ok">
            Citas concluidas
          </span>
        </article>
      </section>

      {/* ---------- Gráficos ---------- */}
      <section className="dash-fila">
        <article className="dash-panel dash-panel--ancho">
          <header className="dash-panel__cabecera">
            <div>
              <h2>Actividad de la semana</h2>
              <p>Citas agendadas por día</p>
            </div>
            <span className="dash-chip">{etiquetaSemana}</span>
          </header>

          <div className="dash-grafico">
            <div className="dash-grafico__eje">
              <span>{maxSemana}</span>
              <span>{Math.max(1, Math.round(maxSemana / 2))}</span>
              <span>0</span>
            </div>

            <svg
              className="dash-grafico__svg"
              viewBox="0 0 560 170"
              preserveAspectRatio="none"
              role="img"
              aria-label="Citas por día de la semana"
            >
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="lineaGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#6d28d9" />
                </linearGradient>
              </defs>

              {[0, 42.5, 85, 127.5, 170].map((y) => (
                <line key={y} x1="0" y1={y} x2="560" y2={y} stroke="#f1eefb" strokeWidth="1" />
              ))}

              <polygon points={area} fill="url(#areaGrad)" />
              <polyline
                points={linea}
                fill="none"
                stroke="url(#lineaGrad)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />

              {puntosProgreso.map((p, i) => (
                <circle
                  key={i}
                  cx={p.x}
                  cy={p.y}
                  r="4"
                  fill="#fff"
                  stroke="#7c3aed"
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>

            <div className="dash-grafico__dias">
              {DIAS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
          </div>
        </article>

        <article className="dash-panel">
          <header className="dash-panel__cabecera">
            <div>
              <h2>Citas por estado</h2>
              <p>Distribución actual</p>
            </div>
          </header>

          <div className="dash-dona-fila">
            <Dona
              segmentos={ESTADOS.map((e) => ({
                clave: e.clave,
                valor: conteoEstados[e.clave],
                color: e.color,
              }))}
              total={totalCitas}
              etiqueta="citas"
            />

            <ul className="dash-leyenda">
              {ESTADOS.map((e) => {
                const valor = conteoEstados[e.clave];
                const pct = totalCitas > 0 ? Math.round((valor / totalCitas) * 100) : 0;
                return (
                  <li key={e.clave}>
                    <span className="dash-leyenda__punto" style={{ background: e.color }} />
                    <span className="dash-leyenda__texto">{e.etiqueta}</span>
                    <span className="dash-leyenda__valor">
                      {valor} ({pct}%)
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </article>
      </section>

      {/* ---------- Próximas citas / categorías ---------- */}
      <section className="dash-fila">
        <article className="dash-panel">
          <header className="dash-panel__cabecera">
            <div>
              <h2>Próximas citas</h2>
              <p>Pendientes y aprobadas</p>
            </div>
            <Link to="/citas" className="dash-enlace">
              Ver todas <Icon name="flecha" />
            </Link>
          </header>

          {proximas.length === 0 ? (
            <div className="dash-vacio">
              <span>📅</span>
              <p>No hay citas próximas</p>
            </div>
          ) : (
            <ul className="dash-lista">
              {proximas.map((c) => (
                <li key={c._id} className="dash-lista__item">
                  <span className="dash-lista__fecha">
                    {new Date(c.fechaCita).toLocaleDateString("es-PE", {
                      day: "2-digit",
                      month: "short",
                      timeZone: "America/Lima",
                    })}
                  </span>
                  <div className="dash-lista__datos">
                    <strong>{c.cliente?.nombre || "—"}</strong>
                    <span>
                      {c.tipoCita?.type || "Cita"} · {formatearFecha(c.fechaCita)}
                    </span>
                  </div>
                  <span
                    className={`dash-estado dash-estado--${(c.estado || "").toLowerCase()}`}
                  >
                    {c.estado}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>

        {isAdmin && (
          <article className="dash-panel">
            <header className="dash-panel__cabecera">
              <div>
                <h2>Catálogo por categoría</h2>
                <p>Participación del inventario</p>
              </div>
              <Link to="/catalogo" className="dash-enlace">
                Gestionar <Icon name="flecha" />
              </Link>
            </header>

            {categoriasTop.length === 0 ? (
              <div className="dash-vacio">
                <span>📦</span>
                <p>Sin productos registrados</p>
              </div>
            ) : (
              <ul className="dash-barras">
                {categoriasTop.map((cat, i) => (
                  <li key={cat.nombre}>
                    <span className={`dash-barras__icono dash-barras__icono--${i}`}>
                      <Icon name="caja" />
                    </span>
                    <div className="dash-barras__datos">
                      <div className="dash-barras__fila">
                        <strong>{cat.nombre}</strong>
                        <span>{cat.cantidad} productos</span>
                      </div>
                      <div className="dash-barras__pista">
                        <div
                          className={`dash-barras__relleno dash-barras__relleno--${i}`}
                          style={{ width: `${cat.porcentaje}%` }}
                        />
                      </div>
                    </div>
                    <span className="dash-barras__pct">{cat.porcentaje}%</span>
                  </li>
                ))}
              </ul>
            )}
          </article>
        )}
      </section>

      {/* Asistente virtual persistente */}
      <Chatbot />
    </div>
  );
};

export default Dashboard;