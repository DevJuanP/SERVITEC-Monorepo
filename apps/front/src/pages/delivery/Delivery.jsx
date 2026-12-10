import React from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button'
import HeroPagina from '../../components/layout/HeroPagina'
import './Delivery.css'

/* ============================================================
   Delivery
   Página informativa. Mismo lenguaje visual que Home y
   Servicios: hero degradado, tarjetas con icono SVG, proceso
   en pasos y CTA final. Sin llamadas al backend.
   ============================================================ */

const WHATSAPP_URL =
  'https://wa.me/51974293850?text=Hola%20SERVITEC%2C%20quiero%20consultar%20por%20un%20delivery'

const OPCIONES_DELIVERY = [
  {
    titulo: 'Envío Express (Solo Lima)',
    etiqueta: 'Más rápido',
    tiempo: 'Menos de 24 horas',
    tiempoNota: 'desde tu compra',
    zona: 'Lima Metropolitana',
    descripcion:
      'Realiza tu compra hoy y recibe tu pedido en menos de 24 horas dentro de Lima Metropolitana.',
    icono: (
      <>
        <rect x="1" y="3" width="15" height="13" rx="1" />
        <path d="M16 8h4l3 3v5h-7V8z" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </>
    ),
    detalles: [
      'Servicio disponible de lunes a sábado.',
      'Entregas rápidas y seguras.',
      'Costo de envío según distrito.',
      'Consulta disponibilidad por zonas antes de comprar.',
    ],
  },
  {
    titulo: 'Envío a Provincia',
    etiqueta: 'Todo el Perú',
    tiempo: '2 a 7 días hábiles',
    tiempoNota: 'según la opción elegida',
    zona: 'Todo el Perú',
    descripcion:
      'Realizamos envíos a todo el Perú con diferentes opciones según tu necesidad.',
    icono: (
      <>
        <line x1="22" y1="2" x2="11" y2="13" />
        <polygon points="22 2 15 22 11 13 2 9 22 2" />
      </>
    ),
    detalles: [
      'Envío Estándar: 4 a 7 días hábiles.',
      'Envío Rápido: 2 a 4 días hábiles.',
      'Envío por Agencia: Olva Courier, Shalom, Marvisur, etc.',
      'Costos y tiempos varían según la ubicación.',
    ],
  },
]

const PASOS = [
  {
    numero: '01',
    titulo: 'Eliges tu producto',
    texto: 'Explora el catálogo y agrega lo que necesitas a tu pedido.',
  },
  {
    numero: '02',
    titulo: 'Confirmas tu pedido',
    texto: 'Coordinamos tu compra y el costo de envío según tu distrito o ciudad.',
  },
  {
    numero: '03',
    titulo: 'Preparamos el envío',
    texto: 'Embalamos tu equipo con cuidado y lo entregamos al courier o al motorizado.',
  },
  {
    numero: '04',
    titulo: 'Lo recibes en casa',
    texto: 'Recibes tu pedido dentro del plazo elegido, rápido y seguro.',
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

function Check() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

export default function Delivery() {
  return (
    <div className="delivery">
      {/* ---------- Hero ---------- */}
      <HeroPagina
        migas={[{ label: 'Inicio', to: '/' }, { label: 'Delivery' }]}
        eyebrow="Envíos a todo el Perú"
        titulo="Opciones de"
        acento="Delivery"
        subtitulo="Recibe tu pedido donde estés, con rapidez y seguridad. Envío express dentro de Lima o envío a provincia por las agencias de tu preferencia."
        datos={[
          { valor: '< 24 h', etiqueta: 'en Lima Metropolitana' },
          { valor: 'Todo el Perú', etiqueta: 'con agencias aliadas' },
          { valor: 'Lun – Sáb', etiqueta: 'entregas express' },
        ]}
        acciones={
          <>
            <Link to="/productos" className="page-hero__btn">
              Ver catálogo
            </Link>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="page-hero__btn page-hero__btn--whatsapp"
            >
              Consultar por WhatsApp
            </a>
          </>
        }
      />

      {/* ---------- Opciones ---------- */}
      <section className="delivery-seccion">
        <div className="delivery__contenedor">
          <h2 className="delivery-titulo-centrado">Elige cómo recibir tu pedido</h2>
          <p className="delivery-intro">
            Dos formas de envío según dónde estés. El costo final se calcula según
            tu distrito o ciudad, y lo confirmamos antes de cerrar tu compra.
          </p>

          <div className="delivery-grid">
            {OPCIONES_DELIVERY.map((opcion) => (
              <article key={opcion.titulo} className="delivery-card">
                <div className="delivery-card__cabecera">
                  <span className="delivery-card__icono">
                    <Icono>{opcion.icono}</Icono>
                  </span>
                  <span className="delivery-card__etiqueta">{opcion.etiqueta}</span>
                </div>

                <h3 className="delivery-card__titulo">{opcion.titulo}</h3>
                <p className="delivery-card__descripcion">{opcion.descripcion}</p>

                <div className="delivery-card__meta">
                  <div className="delivery-card__meta-item">
                    <strong>{opcion.tiempo}</strong>
                    <span>{opcion.tiempoNota}</span>
                  </div>
                  <div className="delivery-card__meta-item">
                    <strong>{opcion.zona}</strong>
                    <span>cobertura</span>
                  </div>
                </div>

                <ul className="delivery-card__detalles">
                  {opcion.detalles.map((detalle) => (
                    <li key={detalle}>
                      <Check />
                      {detalle}
                    </li>
                  ))}
                </ul>

                <div className="delivery-card__pie">
                  <Button
                    as={Link}
                    to="/productos"
                    variant="primary"
                    size="md"
                    fullWidth
                    className="delivery-card__btn"
                  >
                    Realizar pedido
                  </Button>
                </div>
              </article>
            ))}
          </div>

          <p className="delivery-nota">
            Envíos a provincia por <strong>Olva Courier</strong>,{' '}
            <strong>Shalom</strong>, <strong>Marvisur</strong> y otras agencias.
            ¿No ves tu ciudad? Escríbenos y confirmamos la cobertura.
          </p>
        </div>
      </section>

      {/* ---------- Proceso ---------- */}
      <section className="delivery-seccion delivery-seccion--gris">
        <div className="delivery__contenedor">
          <h2 className="delivery-titulo-centrado">Cómo funciona</h2>
          <p className="delivery-intro">
            Un proceso simple, desde que eliges tu producto hasta que lo recibes
            en casa.
          </p>

          <ol className="delivery-pasos">
            {PASOS.map((paso) => (
              <li key={paso.numero} className="delivery-paso">
                <span className="delivery-paso__numero">{paso.numero}</span>
                <h3>{paso.titulo}</h3>
                <p>{paso.texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="delivery-cta">
        <div className="delivery__contenedor delivery-cta__contenido">
          <h2>¿Listo para recibir tu pedido?</h2>
          <p>
            Explora el catálogo y elige lo que necesitas. Si tienes dudas sobre
            zonas o tiempos de envío, te las resolvemos por WhatsApp.
          </p>
          <div className="delivery-cta__acciones">
            <Link to="/productos" className="delivery-btn delivery-btn--claro">
              Ver catálogo
            </Link>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="delivery-btn delivery-btn--whatsapp"
            >
              Consultar por WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
