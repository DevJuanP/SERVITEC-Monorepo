import React from 'react'
import { Link } from 'react-router-dom'
import HeroPagina from '../../components/layout/HeroPagina'
import './MapSite.css'

const ENLACES = [
  {
    label: 'Inicio',
    to: '/',
    hijos: [
      {
        label: 'Catálogo',
        to: '/productos',
        hijos: [
          { label: 'Laptops Gamer', to: '/productos/laptops_gaming' },
          { label: 'Otras Laptops', to: '/productos/laptops_otras' },
          { label: 'PC Armadas', to: '/productos/pc_combos' },
          { label: 'PC Profesional', to: '/productos/pc_profesional' },
          { label: 'PC Oficina', to: '/productos/pc_oficinas' },
          { label: 'Monitores', to: '/productos/componentes_monitores' },
          { label: 'Cases', to: '/productos/componentes_cases' },
          { label: 'Placas madre', to: '/productos/componentes_mb' },
          { label: 'RAM', to: '/productos/componentes_ram' },
          { label: 'CPU', to: '/productos/componentes_cpus' },
          { label: 'Almacenamiento', to: '/productos/componentes_memorias' },
          { label: 'Otros', to: '/productos/componentes_otros' },
        ],
      },
      { label: 'Nuestros servicios', to: '/servicios' },
      { label: 'Nuestros Locales', to: '/locales' },
      { label: 'Modalidad de pago', to: '/pago' },
      { label: 'Delivery', to: '/delivery' },
    ],
  },
]

export default function MapSite() {
  return (
    <div className="mapSite-page">
      <HeroPagina
        compacto
        migas={[{ label: 'Inicio', to: '/' }, { label: 'Mapa de sitio' }]}
        eyebrow="SERVITEC · Navegación"
        titulo="Mapa de"
        acento="sitio"
        subtitulo="Navega por todas las secciones de SERVITEC."
        posicion="center 45%"
      />

      <nav className="mapSite-navegacion" aria-label="Mapa del sitio">
        <ul className="mapSite-lista">
          {ENLACES.map((seccion) => (
            <li key={seccion.label} className="mapSite-item">
              <Link to={seccion.to} className="mapSite-enlace mapSite-enlace--principal">
                {seccion.label}
              </Link>
              {seccion.hijos && seccion.hijos.length > 0 && (
                <ul className="mapSite-subnivel">
                  {seccion.hijos.map((hijo) => (
                    <li key={hijo.label} className="mapSite-item">
                      <Link
                        to={hijo.to}
                        className={`mapSite-enlace ${
                          hijo.hijos ? 'mapSite-enlace--con-hijos' : ''
                        }`}
                      >
                        {hijo.label}
                      </Link>
                      {hijo.hijos && hijo.hijos.length > 0 && (
                        <ul className="mapSite-subnivel">
                          {hijo.hijos.map((nieto) => (
                            <li key={nieto.label} className="mapSite-item">
                              <Link
                                to={nieto.to}
                                className="mapSite-enlace mapSite-enlace--terciario"
                              >
                                {nieto.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
