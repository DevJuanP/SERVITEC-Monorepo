import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../servicios/api'
import './home.css'

/* ============================================================
   Home — Landing de hardware y equipos TI
   Estructura tomada de https://alphatech.com.pe/servicios/hardware-ti
   Datos: catálogo real de SERVITEC (GET /api/productos, /api/categorias)
   ============================================================ */

const WHATSAPP_URL = 'https://wa.me/51987654321'

const ICONOS = {
  laptop: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M2 20h20" />
    </>
  ),
  briefcase: (
    <>
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </>
  ),
  desktop: (
    <>
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8" />
      <path d="M12 17v4" />
    </>
  ),
  cpu: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <rect x="9" y="9" width="6" height="6" />
      <path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2" />
    </>
  ),
  monitor: (
    <>
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </>
  ),
  drive: (
    <>
      <line x1="22" y1="12" x2="2" y2="12" />
      <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
      <line x1="6" y1="16" x2="6.01" y2="16" />
      <line x1="10" y1="16" x2="10.01" y2="16" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </>
  ),
  truck: (
    <>
      <rect x="1" y="3" width="15" height="13" />
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  refresh: (
    <>
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </>
  ),
  card: (
    <>
      <rect x="1" y="4" width="22" height="16" rx="2" />
      <line x1="1" y1="10" x2="23" y2="10" />
    </>
  ),
  headphones: (
    <>
      <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z" />
    </>
  ),
  cart: (
    <>
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </>
  ),
  check: <polyline points="20 6 9 17 4 12" />,
  arrow: (
    <>
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </>
  ),
}

function Icon({ name, className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONOS[name]}
    </svg>
  )
}

/* ---------- Contenido estático de la landing ---------- */

const EQUIPOS = [
  {
    key: 'laptops_gaming',
    titulo: 'Laptops Gamer',
    icono: 'laptop',
    descripcion:
      'Equipos de alto rendimiento para gaming, diseño y edición con configuraciones personalizadas.',
    respaldo: 'Alienware, ROG, Legion',
  },
  {
    key: 'laptops_otras',
    titulo: 'Laptops Profesionales',
    icono: 'briefcase',
    descripcion:
      'Laptops ligeras y duraderas para trabajo profesional, estudio y movilidad empresarial.',
    respaldo: 'Dell, HP, Lenovo',
  },
  {
    key: 'pc_combos',
    titulo: 'PC Armadas y Combos',
    icono: 'desktop',
    descripcion:
      'Computadoras listas para usar, balanceadas para gaming, hogar y productividad diaria.',
    respaldo: 'Armado y garantía SERVITEC',
  },
  {
    key: 'pc_profesional',
    titulo: 'Workstations',
    icono: 'cpu',
    descripcion:
      'Estaciones de trabajo para CAD, renderizado 3D, desarrollo y aplicaciones que exigen recursos.',
    respaldo: 'Xeon, Threadripper, Precision',
  },
  {
    key: 'pc_oficinas',
    titulo: 'PC de Oficina',
    icono: 'monitor',
    descripcion:
      'Equipos confiables para tareas administrativas, atención al cliente y oficinas.',
    respaldo: 'Intel y AMD',
  },
  {
    key: 'componentes_otros',
    titulo: 'Componentes y Accesorios',
    icono: 'drive',
    descripcion:
      'Almacenamiento, periféricos, memorias y accesorios para completar o renovar tu equipo.',
    respaldo: 'Kingston, Corsair, Samsung',
  },
]

const MARCAS = [
  'Dell',
  'HP',
  'Lenovo',
  'ASUS',
  'MSI',
  'Acer',
  'Razer',
  'Apple',
  'Logitech',
  'Kingston',
  'Corsair',
  'Samsung',
]

const CONFIGURACIONES = [
  {
    nombre: 'Oficina Básica',
    descripcion: 'Ideal para tareas administrativas y trabajo de oficina',
    specs: ['Intel i5 / AMD Ryzen 5', '8GB RAM DDR4', '256GB SSD', '14" Full HD'],
    categoria: 'pc_oficinas',
    respaldo: 2200,
    destacada: false,
    color: '#0891b2',
  },
  {
    nombre: 'Gaming / Alto Rendimiento',
    descripcion: 'Para gaming, diseño, edición y trabajo intensivo',
    specs: [
      'Intel i7 / AMD Ryzen 7',
      '16GB RAM DDR4/DDR5',
      '512GB NVMe SSD',
      '15.6" Full HD IPS',
    ],
    categoria: 'laptops_gaming',
    respaldo: 1800,
    destacada: true,
    color: '#2563eb',
  },
  {
    nombre: 'Workstation',
    descripcion: 'Máximo rendimiento para aplicaciones críticas',
    specs: ['Intel i9 / AMD Ryzen 9', '32GB+ RAM DDR5', '1TB+ NVMe SSD', '17" 4K / Dual Monitor'],
    categoria: 'pc_profesional',
    respaldo: 6800,
    destacada: false,
    color: '#7c3aed',
  },
]

const VALOR_AGREGADO = [
  {
    icono: 'settings',
    titulo: 'Configuración Completa',
    texto:
      'Instalación de sistema operativo, software empresarial, configuración de dominio y migración de datos.',
  },
  {
    icono: 'truck',
    titulo: 'Entrega e Instalación',
    texto:
      'Entrega a nivel nacional con instalación, capacitación básica y verificación de funcionamiento.',
  },
  {
    icono: 'shield',
    titulo: 'Garantía Extendida',
    texto:
      'Garantía de fábrica más soporte técnico adicional con reparación y revisión especializada.',
  },
  {
    icono: 'refresh',
    titulo: 'Upgrade y Trade-in',
    texto:
      'Actualizaciones de hardware y programas de intercambio para renovar tu parque informático.',
  },
  {
    icono: 'card',
    titulo: 'Financiamiento',
    texto:
      'Opciones de pago y financiamiento para facilitar la adquisición de equipos y accesorios.',
  },
  {
    icono: 'headphones',
    titulo: 'Soporte Continuo',
    texto:
      'Atención técnica, mantenimiento preventivo y actualizaciones de software incluidas.',
  },
]

/* ---------- Utilidades ---------- */

const claveCategoria = (producto) => {
  const nombre = producto?.categoria?.name
  const sub = producto?.categoria?.Subcategoria ?? producto?.categoria?.subcategoria
  if (!nombre || !sub) return null
  return `${nombre}_${sub}`
}

const formatearSoles = (valor) => {
  if (!Number.isFinite(valor)) return '—'
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    maximumFractionDigits: 0,
  }).format(valor)
}

/* ---------- Página ---------- */

export default function Home() {
  const [productos, setProductos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let activo = true

    api
      .get('/api/productos', { params: { size: 500 } })
      .then((res) => {
        if (!activo) return
        const lista = Array.isArray(res.data?.content)
          ? res.data.content
          : Array.isArray(res.data?.productos)
            ? res.data.productos
            : Array.isArray(res.data)
              ? res.data
              : []
        setProductos(lista)
        setError(false)
      })
      .catch((err) => {
        console.error('No se pudo cargar el catálogo del home:', err)
        if (activo) setError(true)
      })
      .finally(() => {
        if (activo) setCargando(false)
      })

    return () => {
      activo = false
    }
  }, [])

  // Resumen por categoría (cantidad disponible + precio mínimo) calculado
  // una sola vez a partir del catálogo real.
  const resumen = useMemo(() => {
    const mapa = new Map()
    productos.forEach((producto) => {
      const clave = claveCategoria(producto)
      const precio = Number(producto?.price)
      if (!clave || !Number.isFinite(precio)) return

      const actual = mapa.get(clave) || { cantidad: 0, minimo: precio }
      actual.cantidad += 1
      actual.minimo = Math.min(actual.minimo, precio)
      mapa.set(clave, actual)
    })
    return mapa
  }, [productos])

  const totalEquipos = productos.length
  const equiposDisponibles = productos.filter((p) => Number(p?.stock) > 0).length
  const porcentajeDisponible = totalEquipos
    ? Math.round((equiposDisponibles / totalEquipos) * 100)
    : 0

  return (
    <div className="hw-home">
      {/* ---------- Hero ---------- */}
      <section className="hw-hero">
        <div className="hw-container hw-hero__contenido">
          <nav className="hw-breadcrumb" aria-label="Ruta de navegación">
            <Link to="/">Inicio</Link>
            <span aria-hidden="true">/</span>
            <Link to="/productos">Catálogo</Link>
            <span aria-hidden="true">/</span>
            <span className="hw-breadcrumb__actual">Hardware TI</span>
          </nav>

          <span className="hw-hero__eyebrow">
            <span className="hw-hero__pulso" aria-hidden="true" />
            SERVITEC · Soporte técnico especializado
          </span>

          <h1 className="hw-hero__titulo">
            Hardware y <span className="hw-hero__titulo-acento">Equipos TI</span>
          </h1>
          <p className="hw-hero__subtitulo">
            Equipos informáticos de calidad con asesoría técnica especializada,
            configuración incluida y garantía real.
          </p>

          <div className="hw-hero__acciones">
            <Link to="/productos" className="hw-btn hw-btn--claro">
              <Icon name="cart" />
              Ver catálogo
            </Link>
            <Link to="/citas" className="hw-btn hw-btn--fantasma">
              Cotizar equipos
            </Link>
          </div>

          <ul className="hw-hero__sellos">
            <li>
              <Icon name="check" /> Configuración incluida
            </li>
            <li>
              <Icon name="check" /> Entrega nacional
            </li>
            <li>
              <Icon name="check" /> Garantía y soporte
            </li>
          </ul>
        </div>

        <aside className="hw-hero__panel" aria-label="Disponibilidad del catálogo">
          <span className="hw-hero__panel-etiqueta">
            <span className="hw-hero__pulso" aria-hidden="true" />
            Catálogo en línea
          </span>
          <strong className="hw-hero__panel-numero">
            {cargando || error ? '—' : equiposDisponibles}
          </strong>
          <span className="hw-hero__panel-texto">equipos disponibles ahora</span>
          <div className="hw-hero__panel-barra" aria-hidden="true">
            <span style={{ width: `${error ? 0 : porcentajeDisponible}%` }} />
          </div>
          <span className="hw-hero__panel-pie">
            {error
              ? 'Catálogo temporalmente no disponible'
              : cargando
                ? 'Sincronizando catálogo…'
                : `${porcentajeDisponible}% del catálogo listo para entrega`}
          </span>
        </aside>
      </section>

      {error && (
        <div className="hw-aviso" role="status">
          No pudimos conectar con el catálogo en este momento. Los conteos se
          actualizarán al restablecerse la conexión.
        </div>
      )}

      {/* ---------- Resumen ---------- */}
      <section className="hw-seccion">
        <div className="hw-container hw-resumen">
          <div className="hw-resumen__texto">
            <h2 className="hw-titulo-izq">Equipos TI que potencian tu productividad</h2>
            <p>
              Seleccionamos cada componente según el uso real de tu equipo:
              desde laptops de alto rendimiento hasta estaciones de trabajo para
              aplicaciones exigentes. Todo con asesoría previa, pruebas y
              entrega verificada.
            </p>
            <p>
              Nuestro servicio incluye configuración del sistema, instalación de
              software, traslado de datos y acompañamiento posterior a la compra.
            </p>

            <div className="hw-metricas">
              <div className="hw-metrica">
                <strong>{cargando ? '—' : totalEquipos}</strong>
                <span>equipos en catálogo</span>
              </div>
              <div className="hw-metrica">
                <strong>{cargando ? '—' : equiposDisponibles}</strong>
                <span>disponibles ahora</span>
              </div>
            </div>

            <div className="hw-etiquetas">
              <span className="hw-etiqueta">
                <Icon name="check" /> Configuración incluida
              </span>
              <span className="hw-etiqueta">
                <Icon name="truck" /> Entrega nacional
              </span>
            </div>
          </div>

          <aside className="hw-resumen__tarjeta">
            <Icon name="desktop" className="hw-resumen__icono" />
            <h3>Calidad garantizada</h3>
            <p>
              Trabajamos con marcas líderes y equipos verificados antes de cada
              entrega, con garantía y soporte técnico propio.
            </p>
          </aside>
        </div>
      </section>

      {/* ---------- Categorías ---------- */}
      <section className="hw-seccion hw-seccion--gris" id="equipos">
        <div className="hw-container">
          <h2 className="hw-titulo-centrado">Equipos y hardware disponible</h2>

          <div className="hw-grid hw-grid--3">
            {EQUIPOS.map((equipo) => {
              const datos = resumen.get(equipo.key)
              return (
                <Link
                  key={equipo.key}
                  to={`/productos/${equipo.key}`}
                  className="hw-card hw-card--enlace"
                >
                  <span className="hw-card__icono">
                    <Icon name={equipo.icono} />
                  </span>
                  <h3>{equipo.titulo}</h3>
                  <p>{equipo.descripcion}</p>
                  <div className="hw-card__pie">
                    {cargando ? (
                      <span className="hw-card__meta">Cargando disponibilidad…</span>
                    ) : datos ? (
                      <span className="hw-card__meta">
                        {datos.cantidad} equipo{datos.cantidad === 1 ? '' : 's'} · desde{' '}
                        {formatearSoles(datos.minimo)}
                      </span>
                    ) : (
                      <span className="hw-card__meta">{equipo.respaldo}</span>
                    )}
                    <span className="hw-card__flecha" aria-hidden="true">
                      <Icon name="arrow" />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* ---------- Marcas ---------- */}
      <section className="hw-seccion">
        <div className="hw-container">
          <h2 className="hw-titulo-centrado">Marcas líderes en hardware</h2>
          <ul className="hw-marcas">
            {MARCAS.map((marca) => (
              <li key={marca}>{marca}</li>
            ))}
          </ul>
          <p className="hw-marcas__nota">
            También trabajamos con Canon, Epson, Brother, TP-Link, Gigabyte y
            muchas más marcas del mercado.
          </p>
        </div>
      </section>

      {/* ---------- Configuraciones ---------- */}
      <section className="hw-seccion hw-seccion--gris">
        <div className="hw-container">
          <h2 className="hw-titulo-centrado">Configuraciones recomendadas</h2>

          <div className="hw-grid hw-grid--3">
            {CONFIGURACIONES.map((config) => {
              const datos = resumen.get(config.categoria)
              const precio = datos ? datos.minimo : config.respaldo

              return (
                <article
                  key={config.nombre}
                  className={`hw-plan ${config.destacada ? 'hw-plan--destacado' : ''}`}
                  style={{ '--hw-plan-color': config.color }}
                >
                  {config.destacada && <span className="hw-plan__badge">Popular</span>}
                  <h3>{config.nombre}</h3>
                  <p className="hw-plan__descripcion">{config.descripcion}</p>

                  <ul className="hw-plan__specs">
                    {config.specs.map((spec) => (
                      <li key={spec}>
                        <Icon name="check" /> {spec}
                      </li>
                    ))}
                  </ul>

                  <div className="hw-plan__pie">
                    <span className="hw-plan__desde">Desde</span>
                    <strong className="hw-plan__precio">
                      {cargando ? '—' : formatearSoles(precio)}
                    </strong>
                    <Link to={`/productos/${config.categoria}`} className="hw-plan__enlace">
                      Ver equipos
                    </Link>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* ---------- Valor agregado ---------- */}
      <section className="hw-seccion">
        <div className="hw-container">
          <h2 className="hw-titulo-centrado">Servicios de valor agregado</h2>

          <div className="hw-grid hw-grid--3">
            {VALOR_AGREGADO.map((servicio) => (
              <article key={servicio.titulo} className="hw-valor">
                <span className="hw-valor__icono">
                  <Icon name={servicio.icono} />
                </span>
                <h3>{servicio.titulo}</h3>
                <p>{servicio.texto}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- CTA final ---------- */}
      <section className="hw-cta">
        <div className="hw-container hw-cta__contenido">
          <h2>¿Necesitas renovar tus equipos TI?</h2>
          <p>Obtén una cotización personalizada según el uso y presupuesto de tu equipo.</p>

          <div className="hw-cta__acciones">
            <Link to="/citas" className="hw-btn hw-btn--claro">
              Solicitar cotización
            </Link>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hw-btn hw-btn--whatsapp"
            >
              <Icon name="whatsapp" />
              Asesoría técnica
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
