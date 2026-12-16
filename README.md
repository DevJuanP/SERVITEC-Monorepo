# SERVITEC — Monorepo

Monorepo del proyecto **SERVITEC** (comercio de hardware y asesoría técnica) desarrollado para
**EFSRT VI**. Reúne el frontend público, el panel de administración, el backend y las migraciones
de base de datos.

## Estructura

```
SERVITEC-Monorepo/
├─ apps/
│  ├─ front/          Frontend público React 19 + Vite (citas por franjas B16)
│  ├─ admin/          Panel de administración React 19 + Vite (implementado)
│  └─ api/            Backend Spring Boot 4.1.x + Java 17  (implementado)
├─ db/
│  └─ migrations/     Migraciones Flyway (esquema V1–V4 + semilla R__01–R__04)
├─ tools/
│  ├─ db-setup/       Script Node.js: crea rol/bases, genera .env y aplica Flyway
│  └─ watsonx-mcp/    Servidor MCP histórico de IBM watsonx (no lo usa el chatbot)
├─ .env.example       Referencia de variables de entorno
├─ render.yaml        Blueprint de Render (BD + API + front + admin)
├─ REGISTRO_GLOBAL.md Resumen de avances por carpeta
└─ README.md
```

> Este clon **no incluye** las carpetas `docs/specs/` ni `docs/plans/` que se mencionan en
> versiones anteriores del README. Las especificaciones y planes de implementación no están en
> este árbol; la documentación académica del proyecto vive en `../DOCU/ServitecPI/`.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 19.1 + Vite 7.1 (JS) · `axios` · `react-router-dom` 7 |
| Panel admin | React 19.2 + Vite 8.3 (JS) · `axios` · `react-router-dom` 7 |
| Backend | Spring Boot 4.1.0 · Java 17 (código) · JRE 21 en Docker · Maven · Controller–Service–Repository |
| Seguridad | Spring Security 7 · OAuth2 Resource Server (JWT HS256) |
| Base de datos | PostgreSQL 18 (Render: PostgreSQL gestionado) |
| Migraciones | Flyway (`db/migrations`) |
| Pruebas | JUnit + MockMvc (14 pruebas; batería P01–P13) |

## Estado actual

- `apps/front` → **implementado** (citas por franjas B16, `CalendarioSemanal`, `FranjaPicker`, `MisCitas`, `Notificaciones`, contacto R-15, conversión Lima→UTC, toasts 400/409, `/admin` retirado, enlace `VITE_ADMIN_URL`).
- `apps/admin` → **implementado** (`apps/admin` funcional en `:5174`: login con guardas por rol, dashboard admin/asesor, catálogo CRUD con stock, citas agenda/filtros/nueva/aprobar/concluir/cancelar, usuarios listado/búsqueda/alta asesor, CORS `:5174` operativo).
- `apps/api` → **implementado** (API REST completa, 14 pruebas en verde con `mvnw.cmd test`).
- `db/migrations` → **implementado** (esquema `V1`–`V4` + semilla `R__01`–`R__04`).
- `tools/db-setup` → **implementado** (mini app Node.js: crea rol/bases, genera `.env` + `dev-env.ps1`/`.sh` y aplica Flyway vía `mvnw flyway:migrate` sin arrancar la API).
- Chatbot → **implementado** en `apps/api` con **DeepSeek** directo (`deepseek-chat`), historial en PostgreSQL y respaldo local; detalle en `../Documnetacion/CHATBOT-DEEPSEEK.md`.
- `tools/watsonx-mcp` → **histórico**: servidor MCP de IBM watsonx que no forma parte del chatbot actual.

## Requisitos previos

- **Node.js** 20+ (recomendado 22; Render usa `NODE_VERSION=22.12.0`) y npm.
- **JDK 21** (LTS) para ejecutar el backend; el `pom.xml` compila con `java.version=17` y la
  imagen Docker usa Temurin 21. Con JDK 17 también compila, pero el entorno recomendado es 21.
- **PostgreSQL 18** local.
- **Git**.

## Entorno y ejecución rápida

### 0. Camino automatizado (recomendado)

`tools/db-setup` crea el rol y las bases, genera los `.env` y aplica las migraciones Flyway
sin arrancar la API:

```powershell
copy tools\db-setup\.env.example tools\db-setup\.env   # y edita la contraseña del superusuario
cd tools\db-setup
npm install
npm run setup
```

Al terminar, carga las variables en la terminal y levanta el backend:

```powershell
. .\dev-env.ps1                          # desde la raíz del repo
cd apps/api
.\mvnw.cmd spring-boot:run
```

Detalles y solución de problemas: `tools/db-setup/README.md`.
Los pasos manuales de abajo siguen siendo válidos si prefieres hacerlo a mano.

### 1. Variables de entorno

Desde la raíz del repo, copia el archivo de ejemplo y ajusta si es necesario:

```powershell
# Windows PowerShell
copy .env.example .env
```

El `.env.example` ya incluye:

```
# --- Puertos y URLs (ningún puerto está escrito en el código) ---
SERVER_PORT=8080            # puerto de la API (application.yml)
VITE_API_URL=http://localhost:8080
VITE_ADMIN_URL=http://localhost:5174
VITE_PORT=5173              # dev server del front (apps/admin usa 5174)

# --- Backend (apps/api) ---
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/servitec
SPRING_DATASOURCE_USERNAME=servitec
SPRING_DATASOURCE_PASSWORD=cambia_esta_password
JWT_SECRET=cambia_este_secreto_super_seguro

# Orígenes permitidos por CORS (los fronts)
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174
```

> **Puertos configurables.** Nada está fijado en el código: el backend lee `SERVER_PORT`
> y `CORS_ALLOWED_ORIGINS`, y cada front lee su `VITE_PORT` en `vite.config.js`.
> Con `tools/db-setup` basta cambiar `API_PORT` / `FRONT_PORT` / `ADMIN_PORT` en
> `tools/db-setup/.env` y re-ejecutar `npm run setup`: se regeneran el `dev-env`,
> los `.env` de los fronts y el CORS de forma consistente. Los valores por defecto
> son los mismos de siempre (`8080`, `5173`, `5174`), así que nadie se ve afectado
> si no toca nada.


> La API importa automáticamente el `.env` de la raíz como propiedades de desarrollo
> (`spring.config.import`). Así `mvnw spring-boot:run` toma `DEEPSEEK_API_KEY`,
> `SPRING_DATASOURCE_*`, `JWT_SECRET` y `SERVER_PORT` sin exportar nada a mano.
> En Render/Docker se usan las variables de entorno del servicio; el archivo es opcional.
>
> **Seguridad:** el `.env` versionado contiene credenciales de desarrollo, incluida la
> API key de DeepSeek. No reutilizar estas credenciales en producción. Si el repositorio
> se comparte o se hace público, rotar la key después de la entrega académica.

> **En otra máquina:** los archivos de entorno **se versionan** en este repo (proyecto de
> dos personas, credenciales solo de desarrollo). Al clonar ya vienen: lo único que hay que
> ajustar es `PGSUPERPASSWORD` en `tools/db-setup/.env` y correr `npm run setup`.
> Detalle completo en `tools/db-setup/README.md` → «Otra máquina (tu compañero, otro PostgreSQL)».

### 2. Levantar el backend (`apps/api`)

Requiere **JDK 21** en `JAVA_HOME` y PostgreSQL corriendo en `:5432` con la BD `servitec`.
El puerto sale de `SERVER_PORT` (por defecto `8080`, el valor de `application.yml`).

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
cd apps/api
.\mvnw.cmd spring-boot:run   # aplica Flyway de db/migrations
```

Si necesitas otro puerto (por ejemplo porque `8080` está ocupado), no toques el código:

```powershell
$env:SERVER_PORT = "8092"    # y ajusta VITE_API_URL de los fronts al mismo valor
```

Verificación de pruebas (P01–P13). Ojo: las pruebas usan `servitec_test`, no la BD de
desarrollo, así que reasigna la URL si cargaste `dev-env.ps1`:

```powershell
$env:SPRING_DATASOURCE_URL = "jdbc:postgresql://localhost:5432/servitec_test"
.\mvnw.cmd test
```

### 3. Levantar el front público (`apps/front`, puerto `VITE_PORT`, por defecto 5173)

```powershell
cd apps/front
copy .env.example .env   # si aún no lo hiciste
npm install              # solo la primera vez
npm run dev              # http://localhost:5173
```

### 4. Panel de administración (`apps/admin`, puerto `VITE_PORT`, por defecto 5174)

Implementado (fase F3). Apunta a la misma API (`VITE_API_URL`).

```powershell
cd apps/admin
copy .env.example .env
npm install
npm run dev              # http://localhost:5174
```

### 5. URLs finales (valores por defecto)

| Servicio | URL | Variable que la define |
|---|---|---|
| Backend API | `http://localhost:8080` | `SERVER_PORT` |
| Front público | `http://localhost:5173` | `VITE_PORT` (apps/front) + `VITE_API_URL` |
| Panel admin | `http://localhost:5174` | `VITE_PORT` (apps/admin) + `VITE_ADMIN_URL` |
| CORS del backend | `5173` y `5174` | `CORS_ALLOWED_ORIGINS` |

## Despliegue en Render

El monorepo se despliega como **4 recursos independientes** definidos en
[`render.yaml`](render.yaml):

| Recurso | Tipo | Carpeta | Qué hace |
|---|---|---|---|
| `servitec-api` | Web Service (Docker) | `apps/api` | Spring Boot; aplica Flyway y expone `/api/**` |
| `servitec-front` | Static Site | `apps/front` | React público (Vite) |
| `servitec-admin` | Static Site | `apps/admin` | Panel de administración (Vite) |
| `servitec-db` | PostgreSQL | — | Base de datos gestionada |

No se pueden desplegar los tres fronts y la API en un solo servicio: son procesos
distintos (Java vs. archivos estáticos) y Render les asigna una URL a cada uno.

### Pasos

1. `Render Dashboard → New → Blueprint` → conecta el repo y la rama
   (`main` o `feat/paul-cambios`). Render lee `render.yaml` y crea todo.
2. En el servicio `servitec-api` → **Environment**, escribe `DEEPSEEK_API_KEY`
   (queda como secreto; no se versiona).
3. Cuando termine el primer deploy, copia las URLs reales y ajústalas:
   - `CORS_ALLOWED_ORIGINS` de la API = URL del front + URL del admin.
   - `VITE_API_URL` de ambos fronts = URL de la API (y `VITE_ADMIN_URL` del front
     = URL del admin).
   Vite incrusta `VITE_*` **en tiempo de build**: tras cambiarlas hay que
   redeployar los static sites (`Manual Deploy → Clear build cache & deploy`).
4. Las migraciones se aplican solas al arrancar la API
   (`SPRING_FLYWAY_LOCATIONS=filesystem:/app/db/migrations`, definido en el
   `Dockerfile`). Los seeds crean el usuario `admin@servitec.pe`.

### Variables que inyecta el blueprint

| Variable | Origen |
|---|---|
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Propiedades de `servitec-db` |
| `JWT_SECRET` | Generado por Render (`generateValue`) |
| `DEEPSEEK_API_KEY` | Se pide en el dashboard (`sync: false`) |
| `CORS_ALLOWED_ORIGINS` | Valor fijo; actualizar con las URLs reales |
| `VITE_API_URL`, `VITE_ADMIN_URL` | Valor fijo; actualizar con las URLs reales |

`application.yml` arma el `jdbc:postgresql://...` con `DB_*` cuando no existe
`SPRING_DATASOURCE_URL`, así que en local todo sigue funcionando igual.

### Proveedor de IA (DeepSeek)

DeepSeek es el único proveedor del chatbot (API compatible con OpenAI). La API key
se configura como secreto; sin ella el chat responde localmente con los mismos datos
reales (0 tokens):

| Variable | Valor |
|---|---|
| `DEEPSEEK_API_KEY` | tu API key de DeepSeek (obligatoria para respuestas con IA) |
| `DEEPSEEK_MODEL` | `deepseek-chat` |
| `DEEPSEEK_URL` | `https://api.deepseek.com/chat/completions` |

Saludos, conteos y FAQs se siguen resolviendo en local (0 tokens); las preguntas
abiertas (incluida la hora y fecha de Lima) llegan a DeepSeek con el contexto real
y el rol del usuario.

### Limitaciones del plan gratuito

- El Web Service **se suspende por inactividad** (~50 s de arranque en frío).
- PostgreSQL gratuito **caduca a los 30 días** y no tiene backups: sirve para la
  demo académica, no para producción.
- El disco es efímero: no guardes archivos subidos en el contenedor.

## Documentación

| Documento | Contenido |
|---|---|
| `README.md` | Este archivo: estructura, stack, ejecución y despliegue. |
| `REGISTRO_GLOBAL.md` | Resumen de avances por carpeta (coordinación). |
| `db/migrations/README.md` | Convenciones Flyway, inventario de migraciones y credenciales demo. |
| `tools/db-setup/README.md` | Setup automatizado de PostgreSQL, `.env` y Flyway. |
| `../Documnetacion/CHATBOT-DEEPSEEK.md` | Arquitectura, configuración y API del chatbot actual. |
| `../DOCU/ServitecPI/` | Documentación académica: inventario, fichas y entregables del curso. |

> Las antiguas carpetas `docs/specs/` y `docs/plans/` no existen en este clon. Si se recuperan
> desde otra rama o repo, conviene actualizar este índice.

## Chatbot (DeepSeek)

El asistente vive en `apps/api` (`ChatService` + `ChatController`) y usa DeepSeek como único
proveedor de IA. Sin `DEEPSEEK_API_KEY` responde en local con datos reales (0 tokens).

| Configuración | Valor por defecto |
|---|---|
| `DEEPSEEK_MODEL` | `deepseek-chat` |
| `DEEPSEEK_URL` | `https://api.deepseek.com/chat/completions` |

Endpoints (requieren JWT con rol `ADMIN`, `ASESOR` o `CLIENTE`):

| Método | Ruta |
|---|---|
| `POST` | `/api/chat/mensaje` |
| `GET` / `DELETE` | `/api/chat/historial` |
| `GET` | `/api/chat/historial/{usuarioId}` (compatibilidad) |
| `DELETE` | `/api/chat/limpiar/{usuarioId}` (compatibilidad) |

> `chat_messages` **no** está en las migraciones Flyway: la crea Hibernate con
> `spring.jpa.hibernate.ddl-auto: update`. Ver `db/migrations/README.md`.

## Convenciones

- **Specs** en español; **JSON y base de datos** en español (contrato existente); **código Java** en inglés.
- Commits en [Conventional Commits](https://www.conventionalcommits.org/).

## Changelog

| Fecha | Cambio |
|---|---|
| 2026-12-13 | **README sincronizado con el código** — Java 17 en `pom.xml` (JRE 21 en Docker), Spring Boot 4.1.0, React/Vite reales, 14 pruebas, chatbot DeepSeek con endpoints reales y `chat_messages` creada por Hibernate; se retiran las referencias a `docs/specs`/`docs/plans`, que no están en este clon. |
| 2026-10-18 | **Puertos por entorno** — se eliminan los puertos literales: la API lee `SERVER_PORT` y `CORS_ALLOWED_ORIGINS` (`application.yml`), y cada front lee `VITE_PORT` en su `vite.config.js` (`strictPort`). `tools/db-setup` deriva todo de `API_PORT`/`FRONT_PORT`/`ADMIN_PORT` y ahora genera `SERVER_PORT`, `CORS_ALLOWED_ORIGINS` y `VITE_PORT` en `dev-env.*` y los `.env`. Defaults intactos (8080/5173/5174). Verificado: API en 8092 por `SERVER_PORT`, CORS acorde, build de ambos fronts y `mvnw test` 14/14. |
| 2026-10-18 | **Setup automatizado de BD** — nuevo `tools/db-setup` (Node.js + `pg`, sin `psql`): crea rol/bases, genera `.env` + `dev-env.ps1`/`.sh`, aplica Flyway y verifica semilla. `apps/api/pom.xml` declara `flyway-maven-plugin` (sin enlazar a fases) para migrar sin arrancar la API. Verificado end-to-end contra PostgreSQL 18 en contenedor (`--reset`, idempotencia y `mvnw test` 14/14 en verde). |
| 2026-10-18 | **F3 Panel admin ✅ verificado** — `apps/admin` (React 19 + Vite 7, `:5174`) funcional: login con guardas por rol (admin/asesor/cliente rechazado), dashboard admin (conteos catálogo + stock agotado) / asesor (agenda), catálogo CRUD admin (`GET /api/productos/admin`, `stock ≥ 0`, `price > 0`, subcategoría válida), citas agenda con filtros + `NuevaCita` (`agregarCitaAdmin` + `FranjaPicker`) + acciones `aprobar`/`completar` (observación obligatoria) / `cancelar` con notificaciones, usuarios listado + búsqueda `clientesPorCorreo` + alta asesores, CORS `:5174` operativo, `npm run build` en verde. |
| 2026-10-18 | **F2 Front público ✅ verificado** — `npm run build` en verde. B16 cerrado: `CalendarioSemanal` (disponibilidadSemana 5×7), `FranjaPicker` (disponibilidad), contacto R-15, conversión Lima→UTC, toasts 400/409, `MisCitas` con cancelación, `Notificaciones` (campana). `/admin` y `CitaAdmin.jsx` retirados. `Header` enlaza panel con `VITE_ADMIN_URL`. Sin URLs `localhost` hardcodeadas. |
| 2026-10-18 | **F1 Backend ✅ verificado** — `mvnw.cmd test` en verde (14 tests: P01–P13 + context + P07) con PostgreSQL 16 local operativo (`servitec` / `servitec_test`, rol `servitec`). Flyway aplica V1–V4 + semillas. CORS `:5173`/`:5174` confirmado. |
| 2026-10-17 | **F1 Backend implementado** — `apps/api` (Spring Boot 4.1 / Java 21): seguridad JWT HS256 + CORS `:5173`/`:5174`, auth/usuarios, catálogo, citas, notificaciones, `GlobalExceptionHandler`. `plan-backend.md` normalizado a plantilla §4. Tests pendientes de BD (resuelto 2026-10-18). |
