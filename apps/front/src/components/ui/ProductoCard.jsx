import { useNavigate } from 'react-router-dom'
import './ProductoCard.css'

const dosLineas = (texto) => {
  if (!texto) return ''
  const partes = Array.isArray(texto) ? texto : [String(texto)]
  return partes.slice(0, 2).join(' · ')
}

export default function ProductoCard({ producto }) {
  const navigate = useNavigate()
  const { name, price, stock, img, description, categoria, id } = producto

  const subcategoria = categoria?.Subcategoria || categoria?.subcategoria || ''
  const nombreCategoria = categoria?.name || ''
  const precio = Number(price) || 0
  const unidades = Number(stock) || 0
  const hayStock = unidades > 0

  const verDetalle = () => navigate(`/productos/detalle/${id}`)

  return (
    <article
      className={`producto-card ${!hayStock ? 'producto-card--agotado' : ''}`}
      onClick={verDetalle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          verDetalle()
        }
      }}
      role="link"
      tabIndex={0}
    >
      <div className="producto-card__imagen">
        <img
          className="producto-card__foto"
          src={img || '/assets/producto-placeholder.svg'}
          alt={name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = '/assets/producto-placeholder.svg'
          }}
        />

        {!hayStock && <span className="producto-card__etiqueta-agotado">Agotado</span>}
        {hayStock && unidades <= 3 && (
          <span className="producto-card__etiqueta-pocas">Últimas {unidades}</span>
        )}

        <span className="producto-card__ver">Ver detalle</span>
      </div>

      <div className="producto-card__cuerpo">
        <p className="producto-card__categoria">
          {nombreCategoria}
          {subcategoria ? ` · ${subcategoria}` : ''}
        </p>

        <h3 className="producto-card__titulo">{name}</h3>

        {description && (
          <p className="producto-card__descripcion">{dosLineas(description)}</p>
        )}

        <div className="producto-card__pie">
          <div className="producto-card__precios">
            <span className="producto-card__precio">S/ {precio.toFixed(2)}</span>
            <span className="producto-card__igv">IGV incluido</span>
          </div>

          <span className={`producto-card__stock ${hayStock ? 'producto-card__stock--ok' : 'producto-card__stock--no'}`}>
            {hayStock ? `${unidades} en stock` : 'Sin stock'}
          </span>
        </div>
      </div>
    </article>
  )
}
