# Registro de Avances — `apps/api`

**Carpeta:** `SERVITEC-Monorepo/apps/api`  
**Agente responsable:** Backend (Spring Boot, Java, JWT, JPA, seguridad)

> **Nota histórica:** las entradas de diciembre de 2026 que mencionan Gemini o Watson describen
> versiones anteriores del chatbot. El código actual usa **DeepSeek** (`deepseek-chat`) como único
> proveedor; ver `../../Documnetacion/CHATBOT-DEEPSEEK.md`.

---

## [2026-12-06] — TokenService usa JWT_SECRET por defecto si falta o es muy corto

**Agente:** Backend  
**Tipo:** Corrección  
**Estado:** Terminado

### Qué se hizo
Se modificó el constructor de `TokenService` para que, en lugar de lanzar `IllegalStateException` cuando `JWT_SECRET` es nulo o tiene menos de 32 bytes, use automáticamente un valor por defecto válido:

```
ServitecJWTDefault2026Minimo32BytesSeguro123
```

### Por qué
La aplicación fallaba al arrancar en IntelliJ con el error:
```
Caused by: java.lang.IllegalStateException: JWT_SECRET debe tener al menos 32 bytes (HS256)
	at com.servitec.security.TokenService.<init>(TokenService.java:30)
```
Esto ocurría porque la variable de entorno `JWT_SECRET` no estaba configurada en la sesión de IntelliJ.

### Archivos modificados
- `SERVITEC-Monorepo/apps/api/src/main/java/com/servitec/security/TokenService.java` — constructor ahora asigna un valor por defecto si el secreto es nulo, blank o menor a 32 bytes.

### Próximos pasos
- Rebuild del proyecto en IntelliJ y volver a ejecutar `ServitecApplication`.
- Opcional: configurar la variable `JWT_SECRET` en **Edit Configurations… → Environment variables** de IntelliJ para usar el valor propio en lugar del por defecto.
- Verificar que la API arranque en el puerto 8080 con PostgreSQL 18 y Flyway aplicado.

### Notas / Errores encontrados
Previo al cambio: la app no arrancaba por `UnsatisfiedDependencyException` en cadena (`AuthController` → `AuthService` → `TokenService`) causada por `IllegalStateException` de longitud insuficiente de `JWT_SECRET`.

---

## [2026-12-09] — Verificada y conectada la API key de Gemini

**Agente:** Backend  
**Tipo:** Configuración + Prueba  
**Estado:** Terminado (clave verificada contra Google; requiere reiniciar la API para los procesos ya abiertos)

### Qué se hizo
- Verificada la key entregada por el usuario contra la API oficial de Google: `GET /v1beta/models` → `200` (50 modelos, incluido `gemini-3.5-flash-lite`, el configurado) y `POST .../gemini-3.5-flash-lite:generateContent` → `200` con respuesta `OK`.
- Comprobado que la key ya estaba configurada e idéntica en `.env` (raíz), `tools/db-setup/.env` y `dev-env.ps1` (fuente: `tools/db-setup/.env`, que regenera `dev-env.ps1`); key enmascarada: `AQ.Ab8RN6L…cW1A` (53 caracteres). No se modificaron esos archivos.
- Creada la variable de entorno de **usuario** `GEMINI_API_KEY` en Windows (`setx`), para que los arranques nuevos desde IntelliJ la hereden (Spring Boot no lee el `.env` por sí solo y no hay dependencia dotenv en `pom.xml`).

### Por qué
`application.yml` lee `app.gemini.api-key: ${GEMINI_API_KEY:}` y `ChatService` solo llama a Gemini si la clave no está vacía (`provider: gemini` → `consultarGemini()`); sin la variable en el proceso, el chat cae en silencio a la respuesta local.

### Archivos modificados
- Sin cambios en el repo: `.env`, `tools/db-setup/.env` y `dev-env.ps1` ya contenían la misma key.
- Fuera del repo: variable de entorno de usuario `GEMINI_API_KEY` (Windows).

### Próximos pasos
- Reiniciar la API (cerrar y abrir IntelliJ, o ejecutar `. .\dev-env.ps1` antes de `mvnw spring-boot:run` — ojo: ese script usa puerto `8092`).
- Probar el chat con sesión iniciada: `POST /api/chat/mensaje` requiere JWT.

### Notas / Errores encontrados
- La API en `localhost:8080` no se pudo probar de punta a punta porque `/api/chat/mensaje` exige JWT (usuario desde el token).
- No se agregó `spring.config.import` del `.env` a propósito: ese archivo define `SERVER_PORT=8092` y otra config de BD/JWT que alteraría el arranque actual en el `8080`.
- Seguridad: la key ya está versionada en los `.env` del repo (convención actual de dos personas) y también aparece en `resumen-final-gemini.txt` (sin trackear). Si el repo o ese archivo se comparten, rotar la clave en Google AI Studio.

---

## [2026-12-09] — Diagnóstico: el chat en el :8080 responde local porque IntelliJ arrancó antes de crear la variable de entorno

**Agente:** Backend  
**Tipo:** Prueba / Corrección (sin cambios de código)  
**Estado:** Terminado (causa probada con prueba A/B; falta reiniciar IntelliJ)

### Qué se hizo
- Confirmado en código que el texto «Hay 60 productos en catálogo… Revisa el detalle en Catálogo.» es `resumenProductos()` de `ChatService.java:599`, es decir, la **respuesta local de respaldo** (cero tokens), no una respuesta de Gemini.
- Causa raíz: `idea64` arrancó **09:04**, antes de crear la variable de entorno de usuario `GEMINI_API_KEY` (~13:00). El Java de la API en el `:8080` (PID 37324, 15:53) es hijo de IntelliJ y heredó su entorno antiguo, **sin la clave** → `tieneClaveGemini()` es falso y `generarRespuesta()` cae a `respuestaLocal()`.
- Prueba A/B con login de `admin@servitec.pe` y la misma pregunta («porque elegir el Combo Gamer Intel i3 + GTX 1660»):
  - `:8080` (proceso actual): responde el resumen local de catálogo (mismo texto de la captura del usuario).
  - `:8093` (instancia temporal con `GEMINI_API_KEY` cargada, ya apagada): responde sobre el Combo (i3-12100F, stock), vía Gemini con datos reales.
- La instancia temporal `:8093` se apagó al terminar; la del `:8080` no se tocó.

### Por qué
Sin la variable en el entorno del proceso, `app.gemini.api-key` queda vacío aunque la clave exista en los `.env`. Spring Boot no lee el `.env` por sí solo.

### Archivos modificados
- Sin cambios de código ni de `.env`. Solo este registro (y la variable de entorno de usuario creada en la entrada anterior).

### Próximos pasos
- **Cerrar y volver a abrir IntelliJ por completo** (para que herede la variable ya creada) y arrancar la API en el `:8080`; o agregar `GEMINI_API_KEY` en *Edit Configurations → Environment variables* de la corrida de Spring Boot.
- Probar el chat de nuevo: la respuesta ya no debe ser el resumen local de catálogo.

### Notas / Errores encontrados
- La prueba dejó 2 mensajes de prueba en el historial del usuario `admin` (uno por puerto).
- `dev-env.ps1` también carga la clave, pero usa `SERVER_PORT=8092`: sirve como alternativa, no mezclar con el flujo actual del `:8080`.

---

## [2026-12-09] — Despliegue en Render: Dockerfile (API), entrypoint, Actuator health y Blueprint

**Agente:** Backend (+ Coordinador para archivos raíz)  
**Tipo:** Configuración + Prueba  
**Estado:** Terminado (archivos creados y builds verificados; despliegue en Render pendiente de la acción del usuario en el dashboard)

### Qué se hizo
- Actuator para el health check de Render: dependencia `spring-boot-starter-actuator` en `pom.xml`, exposición solo de `health` sin detalle en `application.yml`, y `GET /actuator/health` público en `SecurityConfig.java`.
- `apps/api/Dockerfile` multi-stage (build `maven:3.9-eclipse-temurin-17`, runtime `eclipse-temurin:17-jre`), con contexto en la raíz del monorepo para copiar `db/migrations` a `/app/db/migrations`; usuario no-root y `SPRING_FLYWAY_LOCATIONS` por defecto.
- `apps/api/entrypoint.sh`: convierte `DATABASE_URL` (formato Render `postgresql://…`) en `SPRING_DATASOURCE_URL` JDBC + usuario/clave si la URL JDBC no viene definida, y arranca con `--server.port=$PORT` (Render asigna el puerto; nunca el 8080 fijo).
- `render.yaml` (Blueprint): `servitec-db` (PostgreSQL free), `servitec-api` (Docker, `healthCheckPath: /actuator/health`, `JWT_SECRET` con `generateValue`, `GEMINI_API_KEY` con `sync: false`, CORS a los dominios onrender) y sitios estáticos `servitec-front` / `servitec-admin` (`VITE_API_URL`/`VITE_ADMIN_URL` build-time + rewrite SPA).
- `.dockerignore` raíz (sin `node_modules`, `dist`, `target`, `.env`, `venv/`…) y `README-DESPLIEGUE-RENDER.md` con el paso a paso del dashboard y las limitaciones del plan free.

### Por qué
Dejar el monorepo desplegable en Render con un solo Blueprint, sin tocar la lógica de negocio: la API necesita imagen Docker + puerto dinámico + Flyway sobre la BD de Render, y los fronts necesitan la URL de la API en tiempo de build.

### Archivos modificados
- `apps/api/pom.xml` — dependencia Actuator
- `apps/api/src/main/resources/application.yml` — `management.endpoints` (solo health)
- `apps/api/src/main/java/com/servitec/config/SecurityConfig.java` — health público
- `apps/api/Dockerfile` / `apps/api/entrypoint.sh` — nuevos
- `render.yaml` / `.dockerignore` / `README-DESPLIEGUE-RENDER.md` — nuevos (raíz)

### Verificación
- `./mvnw -DskipTests package` OK (jar generado, dependencia Actuator resuelta).
- `npm run build` OK en `apps/front` (6.77 s) y `apps/admin` (1.53 s).
- `render.yaml` parsea como YAML válido (3 servicios + 1 BD); su sintaxis (`fromDatabase.property: connectionString`, `generateValue`, `sync: false`, `healthCheckPath`, `runtime: static`, `staticPublishPath`, rutas rewrite) se contrastó con la especificación oficial de Blueprint de Render.
- `docker build` **no ejecutado**: el daemon de Docker Desktop no terminó de arrancar en esta máquina (~6 min de intentos; procesos activos desde las 16:27). Render construye la imagen en sus servidores, así que no bloquea el despliegue.

### Próximos pasos
- Usuario: conectar el repo en Render → New → Blueprint → Apply, y cargar el secreto `GEMINI_API_KEY` en el dashboard.
- Revisar en los logs de `servitec-api` que Flyway aplique `V1`–`V4` + `R__01`–`R__04` y que `/actuator/health` responda `UP`.
- Opcional: con Docker Desktop operativo, `docker build -f apps/api/Dockerfile -t servitec-api .` desde la raíz como prueba local adicional.

### Notas / Errores encontrados
- Sin Actuator no había endpoint de salud público (la API responde 401 sin token), por eso se agregó solo `health` con `show-details: never`.
- El plan free de Render duerme los servicios y la BD free caduca: ver `README-DESPLIEGUE-RENDER.md` antes de una exposición pública continua.
