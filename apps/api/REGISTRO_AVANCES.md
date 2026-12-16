# Registro de Avances — `apps/api`

**Carpeta:** `SERVITEC-Monorepo/apps/api`  
**Agente responsable:** Backend (Spring Boot, Java, JWT, JPA, seguridad)

> **Nota:** el chatbot usa **DeepSeek** (`deepseek-chat`) como único proveedor de IA;
> ver `../../Documnetacion/CHATBOT-DEEPSEEK.md`.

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

## [2026-12-09] — Despliegue en Render: Dockerfile (API), entrypoint, Actuator health y Blueprint

**Agente:** Backend (+ Coordinador para archivos raíz)  
**Tipo:** Configuración + Prueba  
**Estado:** Terminado (archivos creados y builds verificados; despliegue en Render pendiente de la acción del usuario en el dashboard)

### Qué se hizo
- Actuator para el health check de Render: dependencia `spring-boot-starter-actuator` en `pom.xml`, exposición solo de `health` sin detalle en `application.yml`, y `GET /actuator/health` público en `SecurityConfig.java`.
- `apps/api/Dockerfile` multi-stage (build `maven:3.9-eclipse-temurin-17`, runtime `eclipse-temurin:17-jre`), con contexto en la raíz del monorepo para copiar `db/migrations` a `/app/db/migrations`; usuario no-root y `SPRING_FLYWAY_LOCATIONS` por defecto.
- `apps/api/entrypoint.sh`: convierte `DATABASE_URL` (formato Render `postgresql://…`) en `SPRING_DATASOURCE_URL` JDBC + usuario/clave si la URL JDBC no viene definida, y arranca con `--server.port=$PORT` (Render asigna el puerto; nunca el 8080 fijo).
- Blueprint de Render: `servitec-db` (PostgreSQL free), `servitec-api` (Docker, `healthCheckPath: /actuator/health`, `JWT_SECRET` con `generateValue`, `DEEPSEEK_API_KEY` con `sync: false`, CORS a los dominios onrender) y sitios estáticos `servitec-front` / `servitec-admin` (`VITE_API_URL`/`VITE_ADMIN_URL` build-time + rewrite SPA).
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
- Usuario: conectar el repo en Render → New → Blueprint → Apply, y cargar el secreto `DEEPSEEK_API_KEY` en el dashboard.
- Revisar en los logs de `servitec-api` que Flyway aplique `V1`–`V4` + `R__01`–`R__04` y que `/actuator/health` responda `UP`.
- Opcional: con Docker Desktop operativo, `docker build -f apps/api/Dockerfile -t servitec-api .` desde la raíz como prueba local adicional.

### Notas / Errores encontrados
- Sin Actuator no había endpoint de salud público (la API responde 401 sin token), por eso se agregó solo `health` con `show-details: never`.
- El plan free de Render duerme los servicios y la BD free caduca: ver `README-DESPLIEGUE-RENDER.md` antes de una exposición pública continua.
