# apps/front — Front público de SERVITEC

Aplicación web pública de SERVITEC (catálogo, servicios, citas, delivery, locales, contacto y
chatbot), construida con **React 19.1**, **Vite 7.1**, `react-router-dom` 7 y `axios`.

## Estado

Implementado. Incluye citas por franjas (B16), calendario semanal, notificaciones, login/registro,
catálogo por categoría y el asistente flotante conectado a la API.

## Ejecución

```powershell
cd apps/front
copy .env.example .env   # si aún no existe
npm install
npm run dev              # http://localhost:5173
```

Variables relevantes (se incrustan en el build de Vite):

| Variable | Uso |
|---|---|
| `VITE_PORT` | Puerto del dev server (por defecto `5173`). |
| `VITE_API_URL` | URL de la API (`http://localhost:8080`). |
| `VITE_ADMIN_URL` | URL del panel admin (`http://localhost:5174`). |

Build de producción:

```powershell
npm run build
```

## Rutas principales

`/` (Home), `/delivery`, `/locales`, `/negocio`, `/pago`, `/servicios`, `/productos`,
`/productos/:categoria`, `/productos/detalle/:id`, `/citas`, `/login`, `/register`, `/mapsite`,
`/users`.

## Estructura

```
src/
├─ componentes/   Header, footer, productos, bot (chatBot.jsx)
├─ components/    UI y layout reutilizable
├─ design-system/ Estilos y tokens
├─ pages/         Home, productos, citas, delivery, locales, pago, login, usuarios…
├─ servicios/     Cliente axios con interceptor JWT
└─ main.jsx       Router
```

## Chatbot

`src/componentes/bot/chatBot.jsx` usa `POST /api/chat/mensaje` y carga/borra el historial con
`GET`/`DELETE /api/chat/historial`. Muestra las recomendaciones como tarjetas y avisa si no hay
sesión. Detalle en `../../Documnetacion/CHATBOT-DEEPSEEK.md`.

## Despliegue

El blueprint `render.yaml` publica este front como Static Site con rewrite `/*` → `/index.html`
para que React Router funcione al recargar. Tras cambiar `VITE_*` hay que redeployar.
