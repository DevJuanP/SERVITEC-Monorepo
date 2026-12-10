import React from 'react'
import Card from '../../components/ui/Card'
import HeroPagina from '../../components/layout/HeroPagina'
import './Locales.css'

const LOCALES = [
  {
    nombre: 'Servitec Total',
    direccion: 'Calle Teodoro Valcárcel 183, Galería El Edén, Santiago de Surco 15023',
    mapa: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31206.608191126998!2d-77.01730802929148!3d-12.124053327704909!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9105c7d2e23d00b3%3A0x1133bbcdfb76ec90!2sServitec%20Total!5e0!3m2!1ses-419!2spe!4v1739769654072!5m2!1ses-419!2spe',
    imagen: 'https://effervescent-concha-1ab1e8.netlify.app/img/cede%20servitec.jpg'
  },
  {
    nombre: 'Wilson Centro Cómputo',
    direccion: 'Jr. Camaná 1178, Lima 15001',
    mapa: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3901.826534011238!2d-77.04020732517465!3d-12.055453388182054!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9105c95c52ec6209%3A0x9f690f7b812a5006!2sWilson%20centro%20c%C3%B3mputo%20compras!5e0!3m2!1ses-419!2spe!4v1739771003542!5m2!1ses-419!2spe',
    imagen: 'https://effervescent-concha-1ab1e8.netlify.app/img/images.jpeg'
  }
]

export default function Locales() {
  return (
    <div className="locales-page">
      <HeroPagina
        compacto
        migas={[{ label: 'Inicio', to: '/' }, { label: 'Nuestros locales' }]}
        eyebrow="SERVITEC · Sedes en Lima"
        titulo="Nuestros"
        acento="locales"
        subtitulo="Visítanos en cualquiera de nuestras sedes en Lima."
        posicion="center 40%"
      />

      <section className="locales-lista">
        <div className="locales-grid">
          {LOCALES.map((local) => (
            <Card key={local.nombre} className="local-card" hoverable>
              <div className="local-card__mapa">
                <iframe
                  src={local.mapa}
                  width="100%"
                  height="200"
                  style={{ border: 0, borderRadius: 'var(--radius-md)' }}
                  loading="lazy"
                  allowFullScreen=""
                  referrerPolicy="no-referrer-when-downgrade"
                  title={`Mapa ${local.nombre}`}
                />
              </div>
              <div className="local-card__contenido">
                <h3 className="local-card__nombre">{local.nombre}</h3>
                <p className="local-card__direccion">{local.direccion}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}
