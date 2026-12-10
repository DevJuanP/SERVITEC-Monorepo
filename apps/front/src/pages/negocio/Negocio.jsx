import React from 'react'
import { Link } from 'react-router-dom'
import HeroPagina from '../../components/layout/HeroPagina'
import './Negocio.css'

/* ============================================================
   Modelo de negocio
   Página informativa. Mismo lenguaje visual que Home y Catálogo.
   ============================================================ */

const PILARES = [
  {
    titulo: 'Venta de equipos',
    texto:
      'Laptops, computadoras armadas y componentes seleccionados según el uso real de cada cliente, con asesoría previa a la compra.',
    icono: (
      <>
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M2 20h20" />
      </>
    ),
  },
  {
    titulo: 'Servicio técnico',
    texto:
      'Mantenimiento, reparación y optimización con diagnóstico previo, repuestos verificados y garantía sobre el trabajo realizado.',
    icono: (
      <>
        <path d="M14.7 6.3a4 4 0 0 1 5 5L9 22H2v-7z" />
        <path d="m7 15 2 2" />
      </>
    ),
  },
  {
    titulo: 'Asesoría personalizada',
    texto:
      'Acompañamos desde la elección del equipo hasta la configuración final, con explicaciones claras y sin tecnicismos innecesarios.',
    icono: (
      <>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </>
    ),
  },
  {
    titulo: 'Soporte postventa',
    texto:
      'Seguimiento después de la entrega: dudas de configuración, actualizaciones y atención directa por nuestros canales habituales.',
    icono: (
      <>
        <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
      </>
    ),
  },
]

const COMPROMISOS = [
  { valor: 'Transparencia', detalle: 'Precios claros y sin costos ocultos.' },
  { valor: 'Garantía', detalle: 'Respaldo real sobre equipos y servicios.' },
  { valor: 'Actualización', detalle: 'Catálogo alineado a las tendencias del mercado.' },
]

const GUIAS = [
  {
    titulo: '¿Cómo elegir un teléfono?',
    descripcion:
      'Desde el procesador hasta la memoria RAM, te explicamos los aspectos clave a considerar al comprar un smartphone.',
    video: 'https://www.youtube.com/embed/QQSbqBvhv10?si=LrD47_dJMBwkI0uQ',
  },
  {
    titulo: '¿Cómo elegir una laptop?',
    descripcion:
      'Desde el procesador hasta la memoria RAM, te explicamos los aspectos clave a considerar al comprar una laptop.',
    video: 'https://www.youtube.com/embed/2yVeZRTkw_Q?si=TopbihDb7P6GTPJ1',
  },
  {
    titulo: 'Hardware vs Software',
    descripcion:
      'La diferencia entre hardware y software explicada de forma sencilla, ideal si quieres entender mejor el mundo de la tecnología.',
    video: 'https://www.youtube.com/embed/rC2PFygrkSs?si=eIkv153Kh7HqXb_o',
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

export default function Negocio() {
  return (
    <div className="negocio">
      {/* ---------- Hero ---------- */}
      <HeroPagina
        migas={[{ label: 'Inicio', to: '/' }, { label: 'Modelo de negocio' }]}
        eyebrow="SERVITEC · Nuestra empresa"
        titulo="Modelo de"
        acento="negocio"
        subtitulo="Confianza, transparencia y compromiso con nuestros clientes: vendemos tecnología y respaldamos cada equipo que sale de nuestras manos."
        acciones={
          <>
            <Link to="/productos" className="page-hero__btn">
              Ver catálogo
            </Link>
            <Link to="/servicios" className="page-hero__btn page-hero__btn--fantasma">
              Nuestros servicios
            </Link>
          </>
        }
      />

      {/* ---------- Descripción ---------- */}
      <section className="negocio-seccion">
        <div className="negocio__contenedor negocio-descripcion">
          <div className="negocio-descripcion__texto">
            <h2 className="negocio-titulo">Cómo trabajamos</h2>
            <p>
              Nuestro modelo se basa en ofrecer productos de alta calidad y un
              servicio excepcional. Nos enfocamos en la venta de computadoras,
              laptops y componentes, así como en la reparación y el mantenimiento
              técnico especializado.
            </p>
            <p>
              Contamos con un equipo capacitado para asesorar a cada cliente en la
              elección de los productos que mejor se adapten a sus necesidades. El
              objetivo es una compra clara, acompañada y con respaldo posterior.
            </p>
            <p>
              Nos mantenemos actualizados con las últimas tendencias tecnológicas
              para ofrecer productos innovadores que cumplan con los estándares
              más altos de calidad.
            </p>
          </div>

          <aside className="negocio-compromisos">
            <h3 className="negocio-compromisos__titulo">Nuestros compromisos</h3>
            <ul>
              {COMPROMISOS.map((item) => (
                <li key={item.valor}>
                  <strong>{item.valor}</strong>
                  <span>{item.detalle}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      {/* ---------- Pilares ---------- */}
      <section className="negocio-seccion negocio-seccion--gris">
        <div className="negocio__contenedor">
          <h2 className="negocio-titulo-centrado">Los cuatro pilares del negocio</h2>

          <div className="negocio-grid">
            {PILARES.map((pilar) => (
              <article key={pilar.titulo} className="negocio-pilar">
                <span className="negocio-pilar__icono">
                  <Icono>{pilar.icono}</Icono>
                </span>
                <h3>{pilar.titulo}</h3>
                <p>{pilar.texto}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Guías ---------- */}
      <section className="negocio-seccion" id="guias">
        <div className="negocio__contenedor">
          <h2 className="negocio-titulo-centrado">Guías de compra</h2>
          <p className="negocio-intro">
            Contenido breve para ayudarte a decidir antes de comprar. Sin tecnicismos
            innecesarios.
          </p>

          <div className="negocio-grid">
            {GUIAS.map((guia) => (
              <article key={guia.titulo} className="negocio-guia">
                <div className="negocio-guia__video">
                  <iframe
                    src={guia.video}
                    title={guia.titulo}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
                <div className="negocio-guia__cuerpo">
                  <h3>{guia.titulo}</h3>
                  <p>{guia.descripcion}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Contacto ---------- */}
      <section className="negocio-cta">
        <div className="negocio__contenedor negocio-cta__contenido">
          <h2>¿Necesitas asesoría?</h2>
          <p>
            Escríbenos y uno de nuestros asesores te ayudará a elegir el equipo
            adecuado o a resolver una falla técnica.
          </p>
          <div className="negocio-cta__acciones">
            <a
              href="https://wa.me/51974293850"
              target="_blank"
              rel="noopener noreferrer"
              className="negocio-btn negocio-btn--whatsapp"
            >
              Escríbenos por WhatsApp
            </a>
            <Link to="/citas" className="negocio-btn negocio-btn--claro">
              Agendar una cita
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
