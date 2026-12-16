# Registro de Avances — `tools/watsonx-mcp`

**Carpeta:** `SERVITEC-Monorepo/tools/watsonx-mcp`  
**Agente responsable:** DevOps / Setup

---

## [2026-12-09] — MCP de IBM watsonx.ai siguiendo el tutorial oficial de IBM Developer

**Agente:** DevOps / Setup  
**Tipo:** Feature + Configuración  
**Estado:** Terminado (servidor creado y conectado; generación real pendiente de credenciales IBM + SDK completo)

### Qué se hizo
- Creado `ibm_watsonx_mcp_server.py` basado en el ejemplo oficial del tutorial (descargado del S3 de IBM Developer): FastMCP con tools `generate_text`, `analyze_sentiment`, `summarize_text`, `get_model_info` y resources `ibm://models/available`, `ibm://config/server-info`, `ibm://examples/prompts`.
- Adaptaciones Windows/proyecto: acepta variables `WATSONX_*` e `IBM_*`; carga `.env` junto al script; sin SDK ni credenciales el servidor igual conecta y lista tools (cada tool devuelve error guiado); sin emojis en logs por consola cp1252.
- `requirements.txt` (con `ibm-watsonx-ai==1.3.23`, `mcp<2`, `python-dotenv`), `.env.example`, `.gitignore` local (`venv/`, `.env`), `test_server.py` adaptado del tutorial y `README.md` (incluye la diferencia Watson Assistant vs watsonx.ai).
- Creado `venv/` con el Python 3.13 de la máquina (fuera del PATH) e instalados `mcp<2` + `python-dotenv`.
- Registrado el server `ibm-watsonx` (local, `protocol: legacy`) en `SERVITEC-Monorepo/opencode.jsonc`.

### Por qué
La rúbrica pide emplear la herramienta Watson de IBM; el usuario entregó el tutorial MCP-watsonx de IBM Developer. Este entregable cubre watsonx.ai vía MCP. El chatbot web de SERVITEC sigue con Gemini (frente Watson Assistant, trabajo separado si la rúbrica lo exige literal).

### Archivos modificados
- `tools/watsonx-mcp/ibm_watsonx_mcp_server.py` — servidor MCP (nuevo)
- `tools/watsonx-mcp/test_server.py` — test cliente MCP (nuevo)
- `tools/watsonx-mcp/requirements.txt` / `.env.example` / `.gitignore` / `README.md` — nuevos
- `opencode.jsonc` — server local `ibm-watsonx` agregado

### Verificación
- `test_server.py` OK (exit 0): conecta por stdio, lista 3 resources + 4 tools, lee `ibm://config/server-info` (`sdk_instalado: false`, `credenciales_configuradas: false`).
- `opencode mcp list` → `ibm-watsonx connected` (junto a gemini-docs, playwright, shadcn).

### Próximos pasos
- Crear cuenta IBM Cloud (trial watsonx.ai), API key y Project ID; copiar `.env.example` a `.env` y completar.
- `venv\Scripts\python -m pip install -r requirements.txt` (instala el SDK completo) y re-probar `generate_text` con generación real.
- Si la rúbrica exige literalmente **Watson Assistant** en la web: crear el asistente en IBM Cloud y embeber su widget/`deploymentId` en `apps/front/src/componentes/bot/chatBot.jsx`.

### Notas / Errores encontrados
- `mcp` 2.x renombró FastMCP → `ModuleNotFoundError: No module named 'mcp.server.fastmcp'`. Solución (recomendada por el propio error): pin `mcp<2` en `requirements.txt`.
- Python no estaba en el PATH (`python`/`py`/`python3` no encontrados); existe en `AppData\Local\Programs\Python\Python313\python.exe` — se usa por ruta completa.
- El ejemplo oficial usa variables `IBM_API_KEY/IBM_URL/IBM_PROJECT_ID` y el cuerpo del tutorial `WATSONX_*`: se aceptan ambas.
