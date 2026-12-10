import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../../components/ui/Card'
import HeroPagina from '../../components/layout/HeroPagina'
import './Pago.css'

const METODOS_PAGO = [
  {
    nombre: 'PLIN',
    imagen: 'https://effervescent-concha-1ab1e8.netlify.app/img/PLIN%202.png',
    cuenta: 'Cuenta Plin: 927-538-7421'
  },
  {
    nombre: 'YAPE',
    imagen: 'https://effervescent-concha-1ab1e8.netlify.app/img/YAPE.png',
    cuenta: 'Cuenta Yape: 987-452-613'
  },
  {
    nombre: 'BCP — Soles (PEN)',
    imagen: 'https://effervescent-concha-1ab1e8.netlify.app/img/BCP.png',
    cuenta: 'CCI: 002-191-30456789231-10\nCuenta: 191-3045678923'
  },
  {
    nombre: 'BCP — Dólares (USD)',
    imagen: 'https://effervescent-concha-1ab1e8.netlify.app/img/BCP.png',
    cuenta: 'CCI: 002-191-30456789231-10\nCuenta: 191-3045678923'
  },
  {
    nombre: 'BBVA — Soles (PEN)',
    imagen: 'https://effervescent-concha-1ab1e8.netlify.app/img/BBVA.png',
    cuenta: 'CCI: 002-191-30456789231-10\nCuenta: 191-3045678923'
  },
  {
    nombre: 'BBVA — Dólares (USD)',
    imagen: 'https://effervescent-concha-1ab1e8.netlify.app/img/BBVA.png',
    cuenta: 'CCI: 002-191-30456789231-10\nCuenta: 191-3045678923'
  }
]

export default function Pago() {
  const navigate = useNavigate()
  const [puedeMostrar, setPuedeMostrar] = useState(false)

  // Verificar autenticación después de render
  useEffect(() => {
    const token = localStorage.getItem('token')
    const rolUsuario = localStorage.getItem('rolUsuario')

    if (!token) {
      // Sin token → ir a login
      navigate('/login')
    } else if (rolUsuario !== 'cliente') {
      // No es cliente → ir a inicio
      navigate('/')
    } else {
      // Es cliente logueado → permitir mostrar la página
      setPuedeMostrar(true)
    }
  }, [navigate])

  // Si aún no sabemos si puede mostrar (primera carga), espera un momento
  // y muestra un mensaje temporal
  if (!puedeMostrar) {
    return (
      <div className="pago-page">
        <HeroPagina
          compacto
          migas={[{ label: 'Inicio', to: '/' }, { label: 'Modalidades de pago' }]}
          eyebrow="SERVITEC · Pago seguro"
          titulo="Modalidades de"
          acento="pago"
          subtitulo="Cargando tu sesión… Por favor, espera."
          posicion="center 42%"
        />
      </div>
    )
  }

  return (
    <div className="pago-page">
      <HeroPagina
        compacto
        migas={[{ label: 'Inicio', to: '/' }, { label: 'Modalidades de pago' }]}
        eyebrow="SERVITEC · Pago seguro"
        titulo="Modalidades de"
        acento="pago"
        subtitulo="Elige el método que más te convenga para pagar tus compras y servicios."
        posicion="center 42%"
      />

      <section className="pago-lista">
        <div className="pago-grid">
          {METODOS_PAGO.map((metodo) => (
            <Card key={metodo.nombre} className="pago-card" hoverable>
              <div className="pago-card__imagen">
                <img src={metodo.imagen} alt={metodo.nombre} loading="lazy" />
              </div>
              <div className="pago-card__contenido">
                <h3 className="pago-card__nombre">{metodo.nombre}</h3>
                <p className="pago-card__cuenta" style={{ whiteSpace: 'pre-line' }}>{metodo.cuenta}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}