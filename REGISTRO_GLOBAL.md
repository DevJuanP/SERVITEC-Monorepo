# Registro Global de Avances — SERVITEC-Monorepo

**Agente responsable:** Coordinador (raíz del monorepo)  
**Índice maestro:** `SISTEMA_DOCUMENTACION_IA.md` (no está en este clon; usar `README.md` y
`../DOCU/ServitecPI/` como referencia).

Resumen rápido de los avances registrados en cada `REGISTRO_AVANCES.md` por carpeta. El detalle vive en cada carpeta; aquí solo se anota el titular.

> **Nota:** el chatbot usa **DeepSeek** (`deepseek-chat`) como único proveedor de IA;
> ver `../Documnetacion/CHATBOT-DEEPSEEK.md`.

| Fecha | Carpeta / Agente | Avance | Estado |
|-------|------------------|--------|--------|
| 2026-12-09 | `apps/front` / Front Público | Rediseño visual de `/delivery`: hero degradado, tarjetas con icono SVG, sección «Cómo funciona» y CTA final, alineado a Home/Servicios | Terminado |
| 2026-12-09 | Raíz / Coordinador (config OpenCode global) | MCP `shadcn` (`npx -y shadcn@latest mcp`) agregado a `~/.config/opencode/opencode.json` bajo `mcp.servers` (forma V2); se limpió la caché `_npx` corrupta que impedía arrancar el servidor | Terminado (reconectar con `/reload` o `/mcps`) |
| 2026-12-09 | Raíz / Coordinador (config OpenCode global) | Corregido timeout de MCP `playwright` + `shadcn`: ambos migrados a `mcp.servers` con `protocol: "legacy"` (sin probe 2026) y `mcp.timeout.startup: 120000` / `catalog: 60000`. Verificado: `opencode mcp list` → ambos `connected` | Terminado |
| 2026-12-09 | `tools/watsonx-mcp` / DevOps | Servidor MCP de IBM watsonx.ai (tutorial oficial IBM Developer): `generate_text`, `analyze_sentiment`, `summarize_text`, `get_model_info` + 3 resources; `venv` con Python 3.13 y registro `ibm-watsonx` en `opencode.jsonc`. Verificado: `connected` y `test_server.py` OK | Terminado (histórico, no lo usa el chatbot) |
| 2026-12-09 | `apps/api` + raíz / Backend-Coordinador | Despliegue en Render listo: `Dockerfile`+`entrypoint.sh` de la API (puerto `$PORT`, JDBC desde `DATABASE_URL`), Actuator `/actuator/health` público, Blueprint de Render (BD + API + Front + Admin estáticos), `.dockerignore` y `README-DESPLIEGUE-RENDER.md`. Builds Java/front/admin y YAML verificados | Terminado (pendiente aplicar Blueprint en Render por el usuario) |
| 2026-12-09 | Raíz + `apps/api` / Coordinador-Backend | `.gitignore` suma `opencode.jsonc`/`.opencode/`; la API se subió al repo destino `Yax-CalleCas/Servitec-api` (estaba vacío) con estructura plana en raíz (`pom.xml`, `src/`, `Dockerfile`/`entrypoint.sh` adaptados, `db/migrations/`, `render.yaml` solo API+BD). Push verificado: HEAD `5969956` | Terminado (falta aplicar Blueprint en Render desde ese repo) |
