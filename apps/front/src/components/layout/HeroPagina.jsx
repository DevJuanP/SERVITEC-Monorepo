import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import './HeroPagina.css'

/* ============================================================
   HeroPagina — hero reutilizable para las páginas internas.
   Replica el lenguaje visual del hero del Home: fotografía de
   fondo, degradado azul/cian, glassmorphism y animación suave.
   ============================================================ */

export default function HeroPagina({
  migas = [],
  eyebrow,
  titulo,
  acento,
  subtitulo,
  acciones,
  datos = [],
  imagen = '/hero-tecnico.jpg',
  posicion,
  compacto = false,
  clase = '',
}) {
  const clases = [
    'page-hero',
    compacto ? 'page-hero--compacto' : '',
    clase,
  ]
    .filter(Boolean)
    .join(' ')

  const estilo = {
    '--page-hero-imagen': `url('${imagen}')`,
    ...(posicion ? { '--page-hero-posicion': posicion } : {}),
  }

  return (
    <section className={clases} style={estilo}>
      <div className="page-hero__contenido">
        {migas.length > 0 && (
          <nav className="page-hero__migas" aria-label="Ruta de navegación">
            {migas.map((miga, indice) => {
              const esUltima = indice === migas.length - 1
              return (
                <Fragment key={`${miga.label}-${indice}`}>
                  {indice > 0 && (
                    <span className="page-hero__separador" aria-hidden="true">
                      /
                    </span>
                  )}
                  {!esUltima && miga.to ? (
                    <Link to={miga.to}>{miga.label}</Link>
                  ) : (
                    <span
                      className={esUltima ? 'page-hero__miga-actual' : undefined}
                      aria-current={esUltima ? 'page' : undefined}
                    >
                      {miga.label}
                    </span>
                  )}
                </Fragment>
              )
            })}
          </nav>
        )}

        {eyebrow && (
          <span className="page-hero__eyebrow">
            <span className="page-hero__pulso" aria-hidden="true" />
            {eyebrow}
          </span>
        )}

        <h1 className="page-hero__titulo">
          {titulo}
          {acento && <span className="page-hero__acento"> {acento}</span>}
        </h1>

        {subtitulo && <p className="page-hero__subtitulo">{subtitulo}</p>}

        {acciones && <div className="page-hero__acciones">{acciones}</div>}

        {datos.length > 0 && (
          <ul className="page-hero__datos">
            {datos.map((dato) => (
              <li key={dato.etiqueta}>
                <strong>{dato.valor}</strong>
                <span>{dato.etiqueta}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
