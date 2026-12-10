import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api from '../../servicios/api'
import ProductoCard from '../../components/ui/ProductoCard'
import HeroPagina from '../../components/layout/HeroPagina'
import { getTitleCategory } from '../../servicios/productos'
import './Productos.css'

/* ============================================================
   Catálogo público — datos reales de GET /api/productos
   La API devuelve un Page de Spring:
   { content: [...], totalElements, totalPages, number, size }
   Los parámetros de paginación son `page` (0-based) y `size`;
   el orden se envía como `sort=campo,direccion`.
   ============================================================ */

const TAMANO_PAGINA = 12

const ORDENES = [
  { valor: 'relevancia', label: 'Relevancia' },
  { valor: 'precio-asc', label: 'Menor precio' },
  { valor: 'precio-desc', label: 'Mayor precio' },
  { valor: 'nombre-asc', label: 'Nombre A-Z' },
]

const NOMBRES_CATEGORIA = {
  laptops: 'Laptops',
  pc: 'Computadoras',
  componentes: 'Componentes',
}

const NOMBRES_SUBCATEGORIA = {
  gaming: 'Gaming',
  otras: 'Otras',
  combos: 'Combos',
  profesional: 'Profesional',
  oficinas: 'Oficinas',
  monitores: 'Monitores',
  cases: 'Cases',
  mb: 'Placas madre',
  ram: 'Memorias RAM',
  cpus: 'Procesadores',
  memorias: 'Almacenamiento',
  otros: 'Otros',
}

const nombreSub = (sub) => NOMBRES_SUBCATEGORIA[sub] || sub

const formatearSoles = (valor) =>
  new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    maximumFractionDigits: 2,
  }).format(Number(valor) || 0)

const normalizar = (texto) => (texto || '').toString().trim().toLowerCase()

export default function Productos() {
  const navigate = useNavigate()
  const { categoria } = useParams()

  const [productos, setProductos] = useState([])
  const [total, setTotal] = useState(0)
  const [totalPaginas, setTotalPaginas] = useState(0)
  const [categorias, setCategorias] = useState([])

  const [pagina, setPagina] = useState(1)
  const [orden, setOrden] = useState('relevancia')
  const [busqueda, setBusqueda] = useState('')

  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [reintento, setReintento] = useState(0)

  // categoria llega como "laptops_gaming"; la API espera ambos valores separados.
  const { catParam, subParam } = useMemo(() => {
    if (!categoria) return { catParam: null, subParam: null }
    const [cat, ...resto] = categoria.split('_')
    return { catParam: cat || null, subParam: resto.join('_') || null }
  }, [categoria])

  // Al cambiar de categoría se vuelve a la primera página.
  useEffect(() => {
    setPagina(1)
  }, [categoria, orden])

  // Árbol de categorías para el panel lateral.
  useEffect(() => {
    let activo = true
    api
      .get('/api/categorias')
      .then((res) => {
        if (!activo) return
        setCategorias(Array.isArray(res.data?.categorias) ? res.data.categorias : [])
      })
      .catch((err) => {
        console.error('No se pudieron cargar las categorías:', err)
      })
    return () => {
      activo = false
    }
  }, [])

  // Productos paginados desde la API.
  useEffect(() => {
    let activo = true
    setCargando(true)
    setError(null)

    const params = {
      page: pagina - 1,
      size: TAMANO_PAGINA,
    }
    if (catParam) params.categoria = catParam
    if (subParam) params.subcategoria = subParam

    if (orden === 'precio-asc') params.sort = 'price,asc'
    if (orden === 'precio-desc') params.sort = 'price,desc'
    if (orden === 'nombre-asc') params.sort = 'name,asc'

    api
      .get('/api/productos', { params })
      .then((res) => {
        if (!activo) return
        const contenido = Array.isArray(res.data?.content) ? res.data.content : []
        setProductos(contenido)
        setTotal(Number(res.data?.totalElements) || 0)
        setTotalPaginas(Number(res.data?.totalPages) || 0)
      })
      .catch((err) => {
        if (!activo) return
        console.error('Error cargando productos:', err)
        setProductos([])
        setTotal(0)
        setTotalPaginas(0)
        setError('No pudimos cargar el catálogo. Revisa tu conexión e inténtalo otra vez.')
      })
      .finally(() => {
        if (activo) setCargando(false)
      })

    return () => {
      activo = false
    }
  }, [catParam, subParam, pagina, orden, reintento])

  const tituloPagina = categoria ? getTitleCategory(categoria) : 'Catálogo de productos'

  const rutaCategoria = (cat, sub) => {
    if (!cat) return '/productos'
    return sub ? `/productos/${cat}_${sub}` : `/productos/${cat}`
  }

  // Búsqueda local sobre la página visible (la API no expone búsqueda por texto).
  const productosVisibles = useMemo(() => {
    const termino = normalizar(busqueda)
    if (!termino) return productos
    return productos.filter((p) => normalizar(p.name).includes(termino))
  }, [productos, busqueda])

  const paginas = useMemo(() => {
    if (totalPaginas <= 1) return []
    const inicio = Math.max(1, Math.min(pagina - 2, totalPaginas - 4))
    const fin = Math.min(totalPaginas, inicio + 4)
    const lista = []
    for (let i = inicio; i <= fin; i += 1) lista.push(i)
    return lista
  }, [pagina, totalPaginas])

  const irAPagina = useCallback(
    (destino) => {
      setPagina(destino)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [],
  )

  const rango = total === 0 ? '0' : `${(pagina - 1) * TAMANO_PAGINA + 1}-${Math.min(pagina * TAMANO_PAGINA, total)}`

  const categoriaActiva = categorias.find((c) => c.name === catParam)

  const migasCatalogo = [
    { label: 'Inicio', to: '/' },
    { label: 'Catálogo', to: '/productos' },
    ...(catParam
      ? [
          {
            label: NOMBRES_CATEGORIA[catParam] || catParam,
            to: rutaCategoria(catParam),
          },
        ]
      : []),
    ...(subParam ? [{ label: nombreSub(subParam) }] : []),
  ]

  const tituloHero = cargando && !categoria ? 'Cargando catálogo…' : tituloPagina
  const partesTitulo = tituloHero.split(' ')
  const acentoHero = partesTitulo.length > 1 ? partesTitulo.pop() : null
  const tituloHeroBase = partesTitulo.join(' ')

  return (
    <div className="catalogo">
      {/* ---------- Encabezado ---------- */}
      <HeroPagina
        migas={migasCatalogo}
        eyebrow="SERVITEC · Catálogo en línea"
        titulo={tituloHeroBase}
        acento={acentoHero}
        subtitulo={
          cargando
            ? 'Consultando disponibilidad y precios actualizados.'
            : error
              ? 'No pudimos cargar el catálogo en este momento. Reintenta en unos segundos.'
              : `${total} producto${total === 1 ? '' : 's'} disponible${total === 1 ? '' : 's'}${
                  subParam ? ` en ${nombreSub(subParam)}` : ''
                }`
        }
        posicion="center 38%"
      />

      <div className="catalogo__contenedor catalogo__cuerpo">
        {/* ---------- Panel de categorías ---------- */}
        <aside className="catalogo__panel">
          <h2 className="catalogo__panel-titulo">Categorías</h2>

          <Link
            to="/productos"
            className={`catalogo__cat ${!catParam ? 'catalogo__cat--activa' : ''}`}
          >
            <span>Todos los productos</span>
          </Link>

          {categorias.map((cat) => (
            <div key={cat.name} className="catalogo__grupo">
              <Link
                to={rutaCategoria(cat.name)}
                className={`catalogo__cat ${catParam === cat.name && !subParam ? 'catalogo__cat--activa' : ''}`}
              >
                <span>{NOMBRES_CATEGORIA[cat.name] || cat.name}</span>
              </Link>

              {Array.isArray(cat.Subcategoria) && cat.Subcategoria.length > 0 && (
                <ul className="catalogo__subs">
                  {cat.Subcategoria.map((sub) => (
                    <li key={sub}>
                      <Link
                        to={rutaCategoria(cat.name, sub)}
                        className={`catalogo__sub ${
                          catParam === cat.name && subParam === sub ? 'catalogo__sub--activa' : ''
                        }`}
                      >
                        {nombreSub(sub)}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </aside>

        {/* ---------- Resultados ---------- */}
        <section className="catalogo__resultados">
          <div className="catalogo__barra">
            <div className="catalogo__buscador">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <line x1="20" y1="20" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="search"
                placeholder="Buscar en esta página…"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                aria-label="Buscar productos en la página actual"
              />
            </div>

            <label className="catalogo__orden">
              <span>Ordenar por</span>
              <select value={orden} onChange={(e) => setOrden(e.target.value)}>
                {ORDENES.map((o) => (
                  <option key={o.valor} value={o.valor}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {subParam && categoriaActiva && (
            <div className="catalogo__chips">
              <Link
                to={rutaCategoria(catParam)}
                className={`catalogo__chip ${!subParam ? 'catalogo__chip--activa' : ''}`}
              >
                Todas
              </Link>
              {categoriaActiva.Subcategoria.map((sub) => (
                <Link
                  key={sub}
                  to={rutaCategoria(catParam, sub)}
                  className={`catalogo__chip ${subParam === sub ? 'catalogo__chip--activa' : ''}`}
                >
                  {nombreSub(sub)}
                </Link>
              ))}
            </div>
          )}

          {error ? (
            <div className="catalogo__estado">
              <div className="catalogo__estado-icono">⚠️</div>
              <h2>No se pudo cargar el catálogo</h2>
              <p>{error}</p>
              <button type="button" className="catalogo__btn" onClick={() => setReintento((n) => n + 1)}>
                Reintentar
              </button>
            </div>
          ) : cargando ? (
            <div className="catalogo__grid" aria-busy="true" aria-live="polite">
              {Array.from({ length: TAMANO_PAGINA }).map((_, i) => (
                <div key={i} className="catalogo__esqueleto">
                  <div className="catalogo__esqueleto-img" />
                  <div className="catalogo__esqueleto-linea" />
                  <div className="catalogo__esqueleto-linea catalogo__esqueleto-linea--corta" />
                </div>
              ))}
            </div>
          ) : productosVisibles.length === 0 ? (
            <div className="catalogo__estado">
              <div className="catalogo__estado-icono">📦</div>
              <h2>{busqueda ? 'Sin coincidencias' : 'No hay productos disponibles'}</h2>
              <p>
                {busqueda
                  ? 'Ningún producto de esta página coincide con la búsqueda.'
                  : 'Prueba con otra categoría o vuelve más tarde.'}
              </p>
              {busqueda ? (
                <button type="button" className="catalogo__btn" onClick={() => setBusqueda('')}>
                  Limpiar búsqueda
                </button>
              ) : (
                <Link to="/productos" className="catalogo__btn">
                  Ver todo el catálogo
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="catalogo__grid">
                {productosVisibles.map((producto) => (
                  <ProductoCard key={producto.id} producto={producto} />
                ))}
              </div>

              <div className="catalogo__pie">
                <span className="catalogo__rango">
                  Mostrando {rango} de {total}
                </span>

                {totalPaginas > 1 && (
                  <nav className="catalogo__paginacion" aria-label="Paginación del catálogo">
                    <button
                      type="button"
                      className="catalogo__pagina"
                      onClick={() => irAPagina(pagina - 1)}
                      disabled={pagina === 1}
                      aria-label="Página anterior"
                    >
                      ‹
                    </button>

                    {paginas.map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={`catalogo__pagina ${n === pagina ? 'catalogo__pagina--activa' : ''}`}
                        onClick={() => irAPagina(n)}
                        aria-current={n === pagina ? 'page' : undefined}
                      >
                        {n}
                      </button>
                    ))}

                    <button
                      type="button"
                      className="catalogo__pagina"
                      onClick={() => irAPagina(pagina + 1)}
                      disabled={pagina === totalPaginas}
                      aria-label="Página siguiente"
                    >
                      ›
                    </button>
                  </nav>
                )}
              </div>
            </>
          )}
        </section>
      </div>

      <p className="catalogo__nota">Precios en soles e IGV incluido. Stock sujeto a disponibilidad.</p>
    </div>
  )
}
