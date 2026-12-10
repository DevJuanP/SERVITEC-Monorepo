import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../servicios/api'
import './ProductoDetalle.css'

/* ============================================================
   Detalle de producto
   La API pública no expone GET /api/productos/{id}: el detalle se
   resuelve consultando el catálogo y buscando el id recibido.
   ============================================================ */

const ProductoDetalle = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const [producto, setProducto] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let activo = true

    if (!id) {
      setError('No se indicó el producto a mostrar.')
      setCargando(false)
      return () => {
        activo = false
      }
    }

    setCargando(true)
    setError(null)

    api
      .get('/api/productos', { params: { size: 500 } })
      .then((res) => {
        if (!activo) return
        const lista = Array.isArray(res.data?.content) ? res.data.content : []
        const encontrado = lista.find((p) => String(p.id) === String(id))
        if (!encontrado) {
          setError('El producto no existe o ya no está disponible.')
          setProducto(null)
          return
        }
        setProducto(encontrado)
      })
      .catch((err) => {
        if (!activo) return
        console.error('Error cargando producto:', err)
        setError('No pudimos cargar el producto. Revisa tu conexión e inténtalo otra vez.')
      })
      .finally(() => {
        if (activo) setCargando(false)
      })

    return () => {
      activo = false
    }
  }, [id])

  if (cargando) {
    return (
      <div className="producto-detalle-page">
        <div className="producto-detalle-cargando">
          <div className="producto-detalle-spinner" aria-hidden="true" />
          <p>Cargando detalle del producto…</p>
        </div>
      </div>
    )
  }

  if (error || !producto) {
    return (
      <div className="producto-detalle-page">
        <div className="producto-detalle-error">
          <div className="producto-detalle-error__icono">⚠️</div>
          <h1 className="producto-detalle-error__titulo">Producto no disponible</h1>
          <p className="producto-detalle-error__texto">{error}</p>
          <button
            type="button"
            className="producto-detalle-btn"
            onClick={() => navigate('/productos')}
          >
            Volver al catálogo
          </button>
        </div>
      </div>
    )
  }

  const { name, price, stock, img, description, categoria } = producto
  const subcategoria = categoria?.Subcategoria || categoria?.subcategoria || ''
  const nombreCategoria = categoria?.name || ''
  const precio = Number(price) || 0
  const unidades = Number(stock) || 0
  const hayStock = unidades > 0
  const caracteristicas = Array.isArray(description)
    ? description
    : description
      ? [String(description)]
      : []

  const rutaCategoria =
    nombreCategoria && subcategoria
      ? `/productos/${nombreCategoria}_${subcategoria}`
      : nombreCategoria
        ? `/productos/${nombreCategoria}`
        : '/productos'

  return (
    <div className="producto-detalle-page">
      <nav className="producto-detalle-breadcrumb" aria-label="Ruta de navegación">
        <ol>
          <li>
            <Link to="/" className="producto-detalle-breadcrumb__link">Inicio</Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link to="/productos" className="producto-detalle-breadcrumb__link">Catálogo</Link>
          </li>
          {nombreCategoria && (
            <>
              <li aria-hidden="true">/</li>
              <li>
                <Link to={rutaCategoria} className="producto-detalle-breadcrumb__link">
                  {subcategoria ? subcategoria.charAt(0).toUpperCase() + subcategoria.slice(1) : nombreCategoria}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">/</li>
          <li>
            <span className="producto-detalle-breadcrumb__actual">{name}</span>
          </li>
        </ol>
      </nav>

      <div className="producto-detalle-container">
        <div className="producto-detalle-imagen">
          <img
            src={img || '/assets/producto-placeholder.svg'}
            alt={name}
            className="producto-detalle-imagen__foto"
            onError={(e) => {
              e.currentTarget.src = '/assets/producto-placeholder.svg'
            }}
          />
        </div>

        <div className="producto-detalle-info">
          <p className="producto-detalle-categorias">
            {nombreCategoria}
            {subcategoria ? ` · ${subcategoria}` : ''}
          </p>

          <h1 className="producto-detalle-titulo">{name}</h1>

          <p className="producto-detalle-precio">S/ {precio.toFixed(2)}</p>
          <p className="producto-detalle-precio-nota">Precio en soles, IGV incluido.</p>

          <div className={`producto-detalle-stock ${hayStock ? 'es-disponible' : 'es-agotado'}`}>
            <span className="producto-detalle-stock__texto">
              {hayStock
                ? `Disponible · ${unidades} unidad${unidades === 1 ? '' : 'es'} en stock`
                : 'Agotado por el momento'}
            </span>
          </div>

          {caracteristicas.length > 0 && (
            <div className="producto-detalle-descripcion">
              <h2>Características</h2>
              <ul>
                {caracteristicas.map((item, indice) => (
                  <li key={indice}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="producto-detalle-acciones">
            <Link to="/citas" className="producto-detalle-btn">
              {hayStock ? 'Solicitar este equipo' : 'Consultar disponibilidad'}
            </Link>
            <Link to="/productos" className="producto-detalle-btn producto-detalle-btn--secundario">
              Seguir viendo catálogo
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductoDetalle
