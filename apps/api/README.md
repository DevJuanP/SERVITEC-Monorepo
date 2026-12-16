# apps/api — Backend de SERVITEC

API REST de SERVITEC implementada con **Spring Boot 4.1.0**, **Java 17** (compilación; el Docker
usa JRE 21) y **Maven**. Arquitectura **Controller–Service–Repository**, persistencia en
**PostgreSQL** y migraciones **Flyway** desde `db/migrations`.

## Estado

Implementado. La API expone catálogo, autenticación, citas, usuarios, notificaciones y chatbot, y
la batería de pruebas P01–P13 está en verde (**14 pruebas**).

## Ejecución local

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
cd apps/api
.\mvnw.cmd spring-boot:run
```

- Puerto: `SERVER_PORT` (por defecto `8080`).
- La configuración se importa del `.env` de la raíz (`spring.config.import`).
- Flyway aplica `../../db/migrations` al arrancar.
- En Render/Docker las variables llegan por el entorno (`DB_*`, `JWT_SECRET`, `DEEPSEEK_*`).

Pruebas (usan `servitec_test`, no la BD de desarrollo):

```powershell
$env:SPRING_DATASOURCE_URL = "jdbc:postgresql://localhost:5432/servitec_test"
.\mvnw.cmd test
```

## Endpoints

Todas las rutas requieren JWT (`Authorization: Bearer <token>`) salvo las públicas indicadas.

| Grupo | Rutas |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login` (públicas) |
| Catálogo | `GET /api/productos`, `GET /api/categorias` (públicas); `GET /api/productos/admin`, `POST/PUT/DELETE /api/productos` (ADMIN) |
| Citas | `GET /api/cita/tipoCita` (pública); `GET /api/cita` (ADMIN/ASESOR); disponibilidad (autenticado); `POST /api/cita/agregarCita` (CLIENTE); `agregarCitaAdmin` (ADMIN); `aprobarCita`/`completarCita` (ADMIN/ASESOR); `cancelarCita` (autenticado) |
| Usuarios | `GET /api/user` (ADMIN); `POST /api/user/asesores` (ADMIN); `GET /api/user/clientesPorCorreo/{texto}` (ADMIN); `GET /api/user/myInfo`, `GET /api/user/asesores` (autenticado) |
| Notificaciones | `GET /api/notificaciones`, `POST /api/notificaciones/leer` (autenticado) |
| Chat | `POST /api/chat/mensaje`; `GET`/`DELETE /api/chat/historial`; rutas legacy por `usuarioId` (ADMIN/ASESOR/CLIENTE) |

El detalle del chat está en `../../Documnetacion/CHATBOT-DEEPSEEK.md`.

## Paquetes

```
com.servitec
├─ config/       Security, CORS, RestTemplate, AppProperties
├─ controller/   Auth, Producto, Cita, Notificacion, User, Chat
├─ dto/          Requests y responses por dominio
├─ exception/    ApiException + GlobalExceptionHandler
├─ model/        Entidades JPA
├─ repository/   Repositorios Spring Data
├─ security/     TokenService (HS256) y converter de roles
└─ service/      Lógica de negocio y ChatService
```

## Seguridad

- JWT HS256 firmado con `JWT_SECRET` (mínimo 32 bytes); expira a los 120 minutos.
- Claims: `sub` = id de usuario, `rol` = `admin`/`asesor`/`cliente`.
- `/api/chat/**` exige rol conocido; el usuario se toma del `sub`, nunca del cuerpo.
- CORS configurable con `CORS_ALLOWED_ORIGINS`.

## Base de datos

- Esquema y semilla: `db/migrations` (`V1`–`V4` + `R__01`–`R__04`).
- `chat_messages` **no** está en Flyway: la crea Hibernate con
  `spring.jpa.hibernate.ddl-auto: update`. Para `validate`/producción conviene una migración `V5`.
