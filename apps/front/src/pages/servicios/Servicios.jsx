import React from 'react'
import { Link } from 'react-router-dom'
import HeroPagina from '../../components/layout/HeroPagina'
import './Servicios.css'

/* ============================================================
   Servicios técnicos
   Página informativa. Mismo lenguaje visual que Home, Catálogo
   y Modelo de negocio.
   ============================================================ */

const SERVICIOS = [
  {
    titulo: 'Mantenimiento preventivo',
    resumen:
      'Limpieza interna, cambio de pasta térmica y revisión de componentes para evitar fallas y alargar la vida del equipo.',
    precio: 'Desde S/ 60',
    duracion: '60 – 90 min',
    icono: (
      <>
        <path d="M14.7 6.3a4 4 0 0 1 5 5L9 22H2v-7z" />
        <path d="m7 15 2 2" />
      </>
    ),
    incluye: ['Limpieza de ventiladores', 'Cambio de pasta térmica', 'Revisión de temperaturas'],
  },
  {
    titulo: 'Reparación de hardware',
    resumen:
      'Diagnóstico y solución de fallas en laptops, PCs de escritorio y componentes, con repuestos verificados.',
    precio: 'Desde S/ 40',
    duracion: '24 – 72 h',
    icono: (
      <>
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M2 20h20" />
      </>
    ),
    incluye: ['Diagnóstico técnico', 'Cambio de piezas', 'Pruebas de estabilidad'],
  },
  {
    titulo: 'Optimización de rendimiento',
    resumen:
      'Actualización de hardware, limpieza de software y eliminación de malware para recuperar velocidad.',
    precio: 'Desde S/ 80',
    duracion: '2 – 4 h',
    icono: (
      <>
        <polyline points="23 4 23 10 17 10" />
        <polyline points="1 20 1 14 7 14" />
        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
      </>
    ),
    incluye: ['Instalación de SSD / RAM', 'Eliminación de virus', 'Ajuste de sistema'],
  },
  {
    titulo: 'Recuperación de datos',
    resumen:
      'Rescate de información en discos dañados o equipos que no arrancan, con evaluación previa del caso.',
    precio: 'Presupuesto',
    duracion: 'Según caso',
    icono: (
      <>
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M3 5v14a9 3 0 0 0 18 0V5" />
        <path d="M3 12a9 3 0 0 0 18 0" />
      </>
    ),
    incluye: ['Evaluación inicial', 'Respaldo de archivos', 'Informe de resultado'],
  },
  {
    titulo: 'Armado de equipos',
    resumen:
      'Configuración de PC a medida según presupuesto y uso: oficina, diseño, gaming o workstation.',
    precio: 'Incluido en compra',
    duracion: '1 – 2 h',
    icono: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="9" y="9" width="6" height="6" />
        <path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2" />
      </>
    ),
    incluye: ['Selección de componentes', 'Armado y cableado', 'Pruebas de rendimiento'],
  },
  {
    titulo: 'Asesoría técnica',
    resumen:
      'Orientación personalizada para elegir equipos o resolver dudas antes y después de la compra.',
    precio: 'Sin costo',
    duracion: 'A coordinar',
    icono: (
      <>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </>
    ),
    incluye: ['Recomendación de equipos', 'Comparativa de opciones', 'Atención por WhatsApp'],
  },
]

const PASOS = [
  {
    numero: '01',
    titulo: 'Nos cuentas el problema',
    texto: 'Describes la falla o lo que necesitas lograr con el equipo.',
  },
  {
    numero: '02',
    titulo: 'Diagnóstico y presupuesto',
    texto: 'Revisamos el caso y te damos un costo claro antes de intervenir.',
  },
  {
    numero: '03',
    titulo: 'Trabajo y pruebas',
    texto: 'Realizamos el servicio y verificamos que todo funcione bien.',
  },
  {
    numero: '04',
    titulo: 'Entrega con garantía',
    texto: 'Recibes el equipo con explicación de lo hecho y respaldo.',
  },
]

function Icono({ children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export default function Servicios() {
  return (
    <div className="servicios">
      {/* ---------- Hero ---------- */}
      <HeroPagina
        migas={[{ label: 'Inicio', to: '/' }, { label: 'Servicios' }]}
        eyebrow="SERVITEC · Servicio técnico especializado"
        titulo="Servicios"
        acento="técnicos"
        subtitulo="Reparamos computadoras, laptops y componentes. Diagnóstico honesto, presupuesto previo y garantía sobre el trabajo realizado."
        datos={[
          { valor: '+500', etiqueta: 'equipos atendidos' },
          { valor: '24 h', etiqueta: 'respuesta técnica' },
          { valor: 'Garantía', etiqueta: 'en cada servicio' },
        ]}
        acciones={
          <>
            <Link to="/citas" className="page-hero__btn">
              Agendar una cita
            </Link>
            <Link to="/productos" className="page-hero__btn page-hero__btn--fantasma">
              Ver catálogo
            </Link>
          </>
        }
      />

      {/* ---------- Catálogo de servicios ---------- */}
      <section className="servicios-seccion">
        <div className="servicios__contenedor">
          <h2 className="servicios-titulo-centrado">Qué hacemos</h2>
          <p className="servicios-intro">
            Servicios puntuales o mantenimiento recurrente. Cada trabajo empieza
            con un diagnóstico y un presupuesto que apruebas antes de comenzar.
          </p>

          <div className="servicios-grid">
            {SERVICIOS.map((servicio) => (
              <article key={servicio.titulo} className="servicios-card">
                <span className="servicios-card__icono">
                  <Icono>{servicio.icono}</Icono>
                </span>

                <h3 className="servicios-card__titulo">{servicio.titulo}</h3>
                <p className="servicios-card__descripcion">{servicio.resumen}</p>

                <ul className="servicios-card__incluye">
                  {servicio.incluye.map((item) => (
                    <li key={item}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="servicios-card__pie">
                  <div>
                    <span className="servicios-card__precio">{servicio.precio}</span>
                    <span className="servicios-card__duracion">{servicio.duracion}</span>
                  </div>
                  <Link to="/citas" className="servicios-card__accion">
                    Agendar
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Proceso ---------- */}
      <section className="servicios-seccion servicios-seccion--gris">
        <div className="servicios__contenedor">
          <h2 className="servicios-titulo-centrado">Cómo funciona</h2>
          <p className="servicios-intro">
            Un proceso simple, sin sorpresas en el costo final.
          </p>

          <ol className="servicios-pasos">
            {PASOS.map((paso) => (
              <li key={paso.numero} className="servicios-paso">
                <span className="servicios-paso__numero">{paso.numero}</span>
                <h3>{paso.titulo}</h3>
                <p>{paso.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="servicios-cta">
        <div className="servicios__contenedor servicios-cta__contenido">
          <h2>¿Tu equipo necesita revisión?</h2>
          <p>
            Agenda una cita y recibe atención personalizada. Si el trabajo no es
            viable, te lo decimos antes de cobrar.
          </p>
          <div className="servicios-cta__acciones">
            <Link to="/citas" className="servicios-btn servicios-btn--claro">
              Agendar cita
            </Link>
            <a
              href="https://wa.me/51974293850"
              target="_blank"
              rel="noopener noreferrer"
              className="servicios-btn servicios-btn--whatsapp"
            >
              Consultar por WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
