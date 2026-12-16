# Registro de Avances — `apps/front`

**Carpeta:** `SERVITEC-Monorepo/apps/front`  
**Agente responsable:** Front Público (React 19 + Vite) + Diseño UI/UX

---

## [2026-12-07] — Rediseño completo UI/UX del front público

**Agente:** Diseño UI/UX / Frontend  
**Tipo:** Feature + Refactor  
**Estado:** Terminado (build en verde)

### Qué se hizo

Se rediseñó por completo el front público de SERVITEC con un sistema de diseño profesional, componentes reutilizables y páginas modernas, manteniendo compatibilidad total con el backend (API `:8080`, JWT, roles, CORS).

#### 1. Sistema de diseño (`src/design-system/`)
- `variables.css` — paleta de colores profesional (azul primario `#1D4ED8`, fondo `#F8FAFC`, texto slate, estados success/warning/danger), tipografía, espaciado, radios, sombras, breakpoints responsive.
- `reset.css` — reset base sin `min-width: 1200px` forzado, fuentes del sistema, box-sizing border-box.

#### 2. Componentes base reutilizables (`src/components/ui/`)
- `Button.jsx/.css` — variantes primary, secondary, outline, danger, ghost; tamaños sm/md/lg; estados disabled y loading.
- `Input.jsx/.css` — inputs de texto, email, tel, select y textarea con estados de error/success y etiquetas.
- `Card.jsx/.css` — tarjetas con imagen, contenido, título, descripción y footer; variante hoverable.
- `Badge.jsx/.css` — etiquetas de estado (default, success, warning, danger, info).

#### 3. Layout (`src/components/layout/`)
- `Layout.jsx` — wrapper con Header + main (Outlet) + Footer.

#### 4. Header rediseñado (`src/componentes/header/`)
- `Header.jsx` y `header.css` — logo, menú navegación, enlaces condicionales por rol (CLIENTE ve Citas, ADMIN/ASESOR ve Panel Admin), usuario logueado con avatar y menú desplegable, notificaciones, botones de iniciar sesión/registrarse/cerrar sesión, sticky y responsive.

#### 5. Footer rediseñado (`src/componentes/footer/`)
- `Footer.jsx` y `footer.css` — marca SERVITEC, enlaces rápidos, información de contacto, derechos de autor, responsive.

#### 6. Página Home rediseñada (`src/pages/home/`)
- `Home.jsx` y `home.css` — hero section con gradiente, estadísticas, CTA, grid de categorías destacadas, sección de servicios técnicos, sección CTA final. Imágenes locales SVG en lugar de externas de GitHub.

#### 7. Página de Citas rediseñada (`src/pages/citas/`)
- `FormularioCitas.jsx` y `citas.css` — formulario de dos columnas usando componentes UI (Input, Button, Badge, Card), validación visual, calendario y franjas integrados, toast notifications.
- `MisCitas.jsx` y `MisCitas.css` — tabla de citas con badges de estado (pendiente, aprobada, realizada, cancelada), botón cancelar, estado vacío.

#### 8. Archivos estáticos
- `src/assets/banner-hero.svg` — banner hero propio, sin depender de imágenes externas de GitHub.

#### 9. Archivos actualizados
- `src/App.jsx` — usa Layout, importa variables.css y reset.css, elimina dependencia de App.css.
- `src/index.css` — limpiado (el reset ya viene de design-system).

### Por qué
El front anterior tenía colores inconsistentes, CSS sin variables, `min-width: 1200px` forzado (sin responsive), imágenes externas de terceros y componentes no reutilizables. El nuevo diseño transmite confianza, profesionalismo y tecnología, adecuado para comercio de hardware y servicio técnico.

### Archivos principales creados/modificados
```
src/design-system/variables.css         (nuevo)
src/design-system/reset.css             (nuevo)
src/components/ui/Button.jsx/.css       (nuevo)
src/components/ui/Input.jsx/.css        (nuevo)
src/components/ui/Card.jsx/.css         (nuevo)
src/components/ui/Badge.jsx/.css        (nuevo)
src/components/layout/Layout.jsx        (nuevo)
src/componentes/header/Header.jsx       (rediseñado)
src/componentes/header/header.css       (rediseñado)
src/componentes/footer/Footer.jsx       (rediseñado)
src/componentes/footer/footer.css       (rediseñado)
src/pages/home/Home.jsx                 (rediseñado)
src/pages/home/home.css                 (rediseñado)
src/pages/citas/FormularioCitas.jsx     (rediseñado)
src/pages/citas/citas.css               (rediseñado)
src/pages/citas/components/MisCitas.jsx (rediseñado)
src/pages/citas/components/MisCitas.css (rediseñado)
src/assets/banner-hero.svg              (nuevo)
src/App.jsx                             (actualizado)
src/index.css                           (limpiado)
```

### Próximos pasos
- Ejecutar `npm run dev` en `apps/front` y verificar en `http://localhost:5173`
- Verificar que la API esté corriendo en `:8080` con PostgreSQL y JWT_SECRET configurado
- Revisar integración con `apps/admin` (puerto 5174) por separado
- Rediseñar páginas restantes (Login, Register, Productos, Servicios, Locales, Pago, Delivery, Negocio) siguiendo el mismo design-system

#### 10. Página de Productos rediseñada (`src/pages/productos/`)
- `Productos.jsx` y `Productos.css` — catálogo elegante con header de categoría, breadcrumb, filtros de subcategoría (chips), grid de tarjetas responsivo, estados de carga y error con diseño, conteo de productos.
- `src/components/ui/ProductoCard.jsx/.css` — tarjeta de producto reutilizable con imagen, nombre, categoría, descripción, precio, badge de stock, botón ver detalle/agregar, hover effect, estado agotado.
- `src/assets/producto-placeholder.svg` — imagen de placeholder propia para productos sin imagen.
- `src/main.jsx` — agregada ruta `/productos` (sin categoría) además de `/productos/:categoria`.

### Por qué
El catálogo anterior tenía un diseño básico, sin filtros, sin estados visuales profesionales, imágenes sin manejo de error y componentes no reutilizables. El nuevo diseño transmite confianza y profesionalismo, adecuado para comercio de hardware.

#### 11. Página Servicios rediseñada (`src/pages/servicios/`)
- `Servicios.jsx` y `Servicios.css` — hero con gradiente, grid de 4 tarjetas de servicio (icono, título, descripción, precio), sección CTA con botón para agendar cita.

#### 12. Página Locales rediseñada (`src/pages/locales/`)
- `Locales.jsx` y `Locales.css` — hero, grid de tarjetas por local con mapa embebido (iframe Google Maps), nombre y dirección de cada sede.

#### 13. Página Pago rediseñada (`src/pages/pago/`)
- `Pago.jsx` y `Pago.css` — hero, grid de tarjetas por método de pago (PLIN, YAPE, BCP Soles/Dólares, BBVA Soles/Dólares), cada una con logo, datos de cuenta y CCI.

#### 14. Página Delivery rediseñada (`src/pages/delivery/`)
- `Delivery.jsx` y `Delivery.css` — hero, tarjetas para Envío Express (Lima) y Envío a Provincia, lista de detalles con checkmarks, botón realizar pedido por opción.

#### 15. Página Modelo de Negocio rediseñada (`src/pages/negocio/`)
- `Negocio.jsx` y `Negocio.css` — hero, sección de descripción en 3 párrafos, sección de guías de compra (teléfono, laptop, hardware vs software) con videos de YouTube, sección de contacto por WhatsApp.

#### 16. Página Mapa de Sitio rediseñada (`src/pages/mapSite/`)
- `MapSite.jsx` y `MapSite.css` — hero, navegación jerárquica con enlaces a todas las secciones del sitio (Inicio, Catálogo con subcategorías, Servicios, Locales, Pago, Delivery).

#### 17. Páginas de Autenticación rediseñadas (`src/pages/logReg/`)
- `login.jsx` y `register.jsx` — usando componentes UI (Card, Input, Button), estados de carga, validación requerida, enlaces entre login/registro, estilos consistentes con el design-system.
- `loginRegister.css` — estilos para páginas de auth con layout centrado, tarjeta con sombra, footer con enlace.

#### 18. Archivos actualizados
- `src/main.jsx` — rutas agregadas para `/productos` (sin parámetro), todas las páginas rediseñadas importadas correctamente.

### Resumen completo de páginas rediseñadas
| Página | Ruta | Estado |
|--------|------|--------|
| Home | `/` | ✅ Terminado |
| Productos / Catálogo | `/productos`, `/productos/:categoria` | ✅ Terminado |
| Servicios | `/servicios` | ✅ Terminado |
| Locales | `/locales` | ✅ Terminado |
| Pago | `/pago` | ✅ Terminado |
| Delivery | `/delivery` | ✅ Terminado |
| Modelo de Negocio | `/negocio` | ✅ Terminado |
| Mapa de Sitio | `/mapsite` | ✅ Terminado |
| Citas | `/citas` | ✅ Terminado |
| Login | `/login` | ✅ Terminado |
| Registro | `/register` | ✅ Terminado |

### Notas / Errores encontrados
- Build de Vite exitoso: `✓ built in 1.71s`, 152 modules transformados.
- No se modificó ningún endpoint ni DTO del backend.
- Endpoints usados: `GET /api/productos`, `GET /api/categorias`, `POST /api/auth/login`, `POST /api/auth/register`.
- `react-toastify` se conserva para notificaciones.
- El chatbot (`react-chatbot-kit`) se mantiene funcional.
- Todos los componentes UI (Button, Input, Card, Badge, ProductoCard) son reutilizables y consistentes.
- Diseño 100% responsive, sin `min-width: 1200px` forzado.

---

## [2026-12-09] — Rediseño visual de la página Delivery (`/delivery`)

**Agente:** Front Público  
**Tipo:** Feature + Refactor (solo diseño)  
**Estado:** Terminado (build en verde, servido por Vite en `:5173`)

### Qué se hizo
- Hero degradado azul alineado a Home/Servicios: breadcrumb Inicio / Delivery, sello «Envíos a todo el Perú», título y subtítulo, CTAs a `/productos` y WhatsApp, y datos destacados (`< 24 h` en Lima, Todo el Perú, Lun–Sáb).
- Tarjetas de opciones rediseñadas: icono SVG (camión / enviar) en caja, etiqueta («Más rápido» / «Todo el Perú»), meta de tiempo y cobertura, lista de detalles con check SVG y botón «Realizar pedido» ahora enlazando a `/productos` (antes no navegaba).
- Nueva sección «Cómo funciona» con 4 pasos (Eliges → Confirmas → Preparamos → Recibes) sobre fondo gris.
- Nota con agencias aliadas (Olva Courier, Shalom, Marvisur) y CTA final degradado con botones a catálogo y WhatsApp (`wa.me/51974293850`, mismo número que Servicios/Negocio).
- CSS reescrito con prefijo `delivery-`, variables locales `--dl-*` y tokens del design-system; responsive a 1024px y 720px, y respeto a `prefers-reduced-motion`.

### Por qué
La página anterior era solo un título centrado y dos tarjetas con emoji, sin hero, pasos ni llamada a la acción, desalineada del resto del rediseño (`/`, `/servicios`, `/productos`).

### Archivos modificados
- `apps/front/src/pages/delivery/Delivery.jsx` — nueva estructura (hero, tarjetas, pasos, CTA); contenido de opciones conservado
- `apps/front/src/pages/delivery/Delivery.css` — CSS anterior reemplazado por el nuevo diseño

### Próximos pasos
- Refrescar `http://localhost:5173/delivery` para ver el rediseño (HMR ya sirve el cambio).
- Opcional: confirmar que el número de WhatsApp de Home (`51987654321`) debe homologarse al de Servicios/Negocio.

### Notas / Errores encontrados
- `npm run build` OK (154 módulos, 4.21s) y ESLint sin errores en `Delivery.jsx`.
- Advertencias CSS preexistentes en otro archivo (`.form-group input[type "email"]`), no relacionadas con este cambio.
- Sin cambios de backend, rutas (`/delivery` intacta) ni endpoints.
