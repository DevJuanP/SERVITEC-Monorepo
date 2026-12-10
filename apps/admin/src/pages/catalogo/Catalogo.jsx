import React, { useCallback, useEffect, useMemo, useState } from "react";
import { productosService } from "../../servicios/productos";
import { toast } from "react-toastify";
import DataTable from "../../components/DataTable";
import Modal from "../../components/Modal";
import ProductoForm from "../../components/ProductoForm";
import ConfirmDialog from "../../components/ConfirmDialog";
import PageHeader from "../../components/PageHeader";
import "./Catalogo.css";

/* ============================================================
   Catálogo e inventario (admin)
   Datos: GET /api/productos/admin (incluye agotados)
   ============================================================ */

const Catalogo = () => {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoEditando, setProductoEditando] = useState(null);
  const [confirmarEliminar, setConfirmarEliminar] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [filtroStock, setFiltroStock] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    try {
      const [productosRes, categoriasRes] = await Promise.all([
        productosService.listar(),
        productosService.obtenerCategorias(),
      ]);
      setProductos(Array.isArray(productosRes) ? productosRes : []);
      setCategorias(Array.isArray(categoriasRes) ? categoriasRes : []);
    } catch (err) {
      console.error("Error cargando catálogo:", err);
      toast.error("No se pudo cargar el catálogo");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const handleNuevo = () => {
    setProductoEditando(null);
    setModalAbierto(true);
  };

  const handleEditar = (producto) => {
    setProductoEditando(producto);
    setModalAbierto(true);
  };

  const confirmarEliminacion = async () => {
    if (!confirmarEliminar) return;
    setGuardando(true);
    try {
      await productosService.eliminar(confirmarEliminar.id);
      toast.success("Producto eliminado con éxito");
      setConfirmarEliminar(null);
      await cargarDatos();
    } catch (err) {
      console.error("Error eliminando producto:", err);
      toast.error(err.response?.data?.error || "No se pudo eliminar el producto");
    } finally {
      setGuardando(false);
    }
  };

  const handleGuardarProducto = async (datosProducto) => {
    setGuardando(true);
    try {
      if (productoEditando) {
        await productosService.actualizar(productoEditando.id, datosProducto);
        toast.success("Producto actualizado con éxito");
      } else {
        await productosService.crear(datosProducto);
        toast.success("Producto registrado con éxito");
      }
      setModalAbierto(false);
      setProductoEditando(null);
      await cargarDatos();
    } catch (err) {
      console.error("Error guardando producto:", err);
      toast.error(err.response?.data?.error || "No se pudo guardar el producto");
      throw err;
    } finally {
      setGuardando(false);
    }
  };

  /* ---------- KPIs ---------- */
  const agotados = useMemo(
    () => productos.filter((p) => Number(p.stock) === 0).length,
    [productos],
  );

  const stockBajo = useMemo(
    () => productos.filter((p) => Number(p.stock) > 0 && Number(p.stock) <= 3).length,
    [productos],
  );

  /* ---------- Filtrado ---------- */
  const productosVisibles = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    return productos.filter((p) => {
      if (filtroCategoria && p.categoria?.name !== filtroCategoria) return false;
      if (filtroStock === "agotado" && Number(p.stock) !== 0) return false;
      if (
        filtroStock === "bajo" &&
        !(Number(p.stock) > 0 && Number(p.stock) <= 3)
      ) {
        return false;
      }
      if (!termino) return true;
      return (
        (p.name || "").toLowerCase().includes(termino) ||
        (p.categoria?.Subcategoria || "").toLowerCase().includes(termino) ||
        (p.categoria?.name || "").toLowerCase().includes(termino)
      );
    });
  }, [productos, busqueda, filtroCategoria, filtroStock]);

  const hayFiltros = !!(busqueda || filtroCategoria || filtroStock);

  /* ---------- Columnas ---------- */
  const columnas = [
    {
      key: "img",
      header: "Producto",
      render: (p) => (
        <div className="cat-producto">
          <span className="cat-producto__miniatura">
            <img
              src={p.img || "/placeholder-producto.svg"}
              alt={p.name}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = "/placeholder-producto.svg";
              }}
            />
          </span>
          <div className="cat-producto__datos">
            <strong>{p.name}</strong>
            <span>{p.description?.[0] || "Sin descripción"}</span>
          </div>
        </div>
      ),
    },
    {
      key: "categoria",
      header: "Categoría",
      render: (p) =>
        p.categoria?.name ? (
          <span className="cat-etiqueta">
            {p.categoria.name}
            {p.categoria.Subcategoria ? ` · ${p.categoria.Subcategoria}` : ""}
          </span>
        ) : (
          <span className="cat-tenue">Sin categoría</span>
        ),
    },
    {
      key: "price",
      header: "Precio",
      render: (p) => (
        <strong className="cat-precio">
          S/ {Number(p.price || 0).toFixed(2)}
        </strong>
      ),
    },
    {
      key: "stock",
      header: "Stock",
      render: (p) => {
        const n = Number(p.stock) || 0;
        const clase = n === 0 ? "agotado" : n <= 3 ? "bajo" : "ok";
        return (
          <span className={`cat-stock cat-stock--${clase}`}>
            {n === 0 ? "Agotado" : `${n} und.`}
          </span>
        );
      },
    },
    {
      key: "actions",
      header: "Acciones",
      width: "120px",
      render: (producto) => (
        <div className="cat-acciones">
          <button
            type="button"
            className="cat-accion cat-accion--editar"
            onClick={() => handleEditar(producto)}
            aria-label={`Editar ${producto.name}`}
            title="Editar"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
            </svg>
          </button>
          <button
            type="button"
            className="cat-accion cat-accion--eliminar"
            onClick={() => setConfirmarEliminar(producto)}
            aria-label={`Eliminar ${producto.name}`}
            title="Eliminar"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
              <line x1="10" y1="11" x2="10" y2="17" />
              <line x1="14" y1="11" x2="14" y2="17" />
            </svg>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="catalogo">
      <PageHeader
        title="Catálogo e inventario"
        subtitle="Gestiona los productos, precios y stock de la tienda."
      >
        <button type="button" className="cat-btn cat-btn--primary" onClick={handleNuevo}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Nuevo producto
        </button>
      </PageHeader>

      {/* KPIs */}
      <section className="cat-kpis">
        <div className="cat-kpi">
          <strong>{productos.length}</strong>
          <span>Productos totales</span>
        </div>
        <div className="cat-kpi cat-kpi--ok">
          <strong>{productos.length - agotados}</strong>
          <span>Con stock</span>
        </div>
        <div className="cat-kpi cat-kpi--alerta">
          <strong>{stockBajo}</strong>
          <span>Stock bajo</span>
        </div>
        <div className="cat-kpi cat-kpi--peligro">
          <strong>{agotados}</strong>
          <span>Agotados</span>
        </div>
      </section>

      {/* Filtros */}
      <section className="cat-barra">
        <div className="cat-buscador">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <line x1="20" y1="20" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            placeholder="Buscar por nombre o categoría…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar productos"
          />
        </div>

        <div className="cat-filtros">
          <select
            value={filtroCategoria}
            onChange={(e) => setFiltroCategoria(e.target.value)}
            aria-label="Filtrar por categoría"
          >
            <option value="">Todas las categorías</option>
            {categorias.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={filtroStock}
            onChange={(e) => setFiltroStock(e.target.value)}
            aria-label="Filtrar por stock"
          >
            <option value="">Todo el stock</option>
            <option value="bajo">Stock bajo (1–3)</option>
            <option value="agotado">Agotados</option>
          </select>

          {hayFiltros && (
            <button
              type="button"
              className="cat-btn cat-btn--ghost"
              onClick={() => {
                setBusqueda("");
                setFiltroCategoria("");
                setFiltroStock("");
              }}
            >
              Limpiar
            </button>
          )}
        </div>
      </section>

      {/* Tabla */}
      <section className="cat-panel">
        <div className="cat-panel__cabecera">
          <h2>
            Inventario
            <span className="cat-panel__contador">{productosVisibles.length}</span>
          </h2>
        </div>

        <DataTable
          data={productosVisibles}
          columns={columnas}
          emptyMessage={
            hayFiltros
              ? "Ningún producto coincide con los filtros."
              : "No hay productos registrados."
          }
          loading={cargando}
        />
      </section>

      <Modal
        isOpen={modalAbierto}
        onClose={() => setModalAbierto(false)}
        title={productoEditando ? "Editar producto" : "Nuevo producto"}
        size="lg"
      >
        <ProductoForm
          categorias={categorias}
          initialData={productoEditando}
          onSubmit={handleGuardarProducto}
          loading={guardando}
        />
      </Modal>

      <ConfirmDialog
        isOpen={!!confirmarEliminar}
        onClose={() => setConfirmarEliminar(null)}
        onConfirm={confirmarEliminacion}
        title="Eliminar producto"
        message={`¿Seguro que deseas eliminar "${confirmarEliminar?.name}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        variant="danger"
        loading={guardando}
      />
    </div>
  );
};

export default Catalogo;
