import api from "./api";

/* ============================================================
   Servicios de catálogo del front público
   El backend expone GET /api/productos (Page de Spring) y
   GET /api/categorias ({ categorias: [{ name, Subcategoria }] }).
   La ruta del front usa la forma "categoria_subcategoria".
   ============================================================ */

export function parsearCategoria(categoriaCompleta) {
  if (!categoriaCompleta) return { categoria: null, subcategoria: null };
  const [categoria, ...resto] = String(categoriaCompleta).split("_");
  return {
    categoria: categoria || null,
    subcategoria: resto.join("_") || null,
  };
}

export async function getProducts(categoriaCompleta, opciones = {}) {
  const { categoria, subcategoria } = parsearCategoria(categoriaCompleta);
  const params = { ...opciones };
  if (categoria) params.categoria = categoria;
  if (subcategoria) params.subcategoria = subcategoria;

  const response = await api.get("/api/productos", { params });
  const data = response.data;

  // Respuesta paginada de Spring
  if (data && Array.isArray(data.content)) {
    return {
      productos: data.content,
      total: Number(data.totalElements) || data.content.length,
      totalPaginas: Number(data.totalPages) || 1,
      pagina: Number(data.number) || 0,
      tamano: Number(data.size) || data.content.length,
    };
  }

  return {
    productos: Array.isArray(data) ? data : [],
    total: Array.isArray(data) ? data.length : 0,
    totalPaginas: 1,
    pagina: 0,
    tamano: Array.isArray(data) ? data.length : 0,
  };
}

export const getByCategory = (categoriaCompleta, productos) => {
  const { categoria, subcategoria } = parsearCategoria(categoriaCompleta);
  if (!categoria || !Array.isArray(productos)) return [];
  return productos.filter((p) => {
    const nombre = (p.categoria?.name || "").trim().toLowerCase();
    const sub = (p.categoria?.Subcategoria || p.categoria?.subcategoria || "")
      .trim()
      .toLowerCase();
    if (nombre !== categoria.toLowerCase()) return false;
    return subcategoria ? sub === subcategoria.toLowerCase() : true;
  });
};

const TITULOS = {
  laptops: "Laptops",
  laptops_gaming: "Laptops Gamer",
  laptops_otras: "Laptops Profesionales",
  pc: "Computadoras",
  pc_combos: "PC Armadas y Combos",
  pc_profesional: "Workstations",
  pc_oficinas: "PC de Oficina",
  componentes: "Componentes",
  componentes_monitores: "Monitores",
  componentes_cases: "Cases",
  componentes_mb: "Placas base (motherboards)",
  componentes_ram: "Memorias RAM",
  componentes_cpus: "Procesadores (CPU)",
  componentes_memorias: "Almacenamiento (SSD / HDD)",
  componentes_otros: "Otros componentes y accesorios",
};

export const getTitleCategory = (categoriaCompleta) => {
  if (!categoriaCompleta) return "Catálogo de productos";
  const clave = String(categoriaCompleta).trim().toLowerCase().replace(/-/g, "_");
  if (TITULOS[clave]) return TITULOS[clave];

  // Categoría desconocida: se muestra legible en vez de "NO ENCONTRADA".
  return clave
    .split("_")
    .filter(Boolean)
    .map((parte) => parte.charAt(0).toUpperCase() + parte.slice(1))
    .join(" ");
};
