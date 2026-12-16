# apps/admin — Panel de administración de SERVITEC

Panel interno de SERVITEC construido con **React 19.2**, **Vite 8.3**, `react-router-dom` 7 y
`axios`. Consume la misma API que el front público.

## Estado

Implementado. Incluye login con guardas por rol, dashboard admin/asesor, catálogo (CRUD y stock),
agenda de citas (filtros, nueva cita, aprobar, concluir, cancelar), usuarios (listado, búsqueda y
alta de asesores) y chatbot del panel.

## Ejecución

```powershell
cd apps/admin
copy .env.example .env   # si aún no existe
npm install
npm run dev              # http://localhost:5174
```

| Variable | Uso |
|---|---|
| `VITE_PORT` | Puerto del dev server (por defecto `5174`). |
| `VITE_API_URL` | URL de la API (`http://localhost:8080`). |

Build: `npm run build`. Lint: `npm run lint` (oxlint).

## Rutas

| Ruta | Pantalla |
|---|---|
| `/login` | Login con guardas por rol. |
| `/` | Dashboard admin/asesor. |
| `/catalogo` | Catálogo, stock y CRUD. |
| `/citas` | Agenda, filtros y acciones sobre citas. |
| `/citas/nueva` | Alta de cita con `FranjaPicker`. |
| `/usuarios` | Listado, búsqueda y alta de asesores. |

## Chatbot del panel

`src/components/Chatbot.jsx` intenta `POST /api/chat/mensaje`; si la API no responde, usa un
respaldo local con conocimiento fijo del negocio. Su historial visible se guarda en
`localStorage` (`servitec_chatbot_historial`). Detalle en
`../../Documnetacion/CHATBOT-DEEPSEEK.md`.

## Despliegue

Se publica como Static Site en Render (`render.yaml`) con rewrite `/*` → `/index.html`. La URL de
la API se inyecta en build con `VITE_API_URL`; tras cambiarla hay que redeployar.
