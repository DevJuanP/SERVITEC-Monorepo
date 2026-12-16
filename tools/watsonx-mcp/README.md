# MCP de IBM watsonx.ai — SERVITEC

Servidor MCP (FastMCP, Python) que expone los modelos de **IBM watsonx.ai**
(Granite, Llama, Mistral) como herramientas para cualquier cliente MCP
(OpenCode, Claude Desktop, MCP Inspector). Basado en el tutorial oficial
*«Building AI applications with Model Context Protocol (MCP)»* de IBM Developer:
https://developer.ibm.com/tutorials/mcp-watsonx/

## Watson Assistant ≠ watsonx.ai (ojo para la rúbrica)

| | IBM **watsonx Assistant** (ex Watson Assistant) | IBM **watsonx.ai + MCP** (este tutorial) |
|---|---|---|
| Qué es | Constructor de chatbots (intenciones, diálogos, widget web) | Modelos de lenguaje (Granite/Llama) accesibles por API |
| Uso típico | Chatbot de atención en la web (ej. el de SERVITEC) | Herramientas IA para agentes de código / apps |
| Entregable | `deploymentId`/`clientId` en `chatBot.jsx` | Este servidor MCP + registro en el cliente MCP |

El chat web de SERVITEC pasó por **Gemini** y hoy usa **DeepSeek** en `apps/api`
(`ChatService`); ninguno de los dos es Watson Assistant. Lo implementado aquí es el
tutorial MCP-watsonx pedido y **no** forma parte del chatbot.

## Tools y resources expuestos

- `generate_text(prompt, model_name, max_tokens, temperature)`
- `analyze_sentiment(text)` · `summarize_text(text, max_length)` · `get_model_info(model_name)`
- Resources: `ibm://models/available`, `ibm://config/server-info`, `ibm://examples/prompts`

## Requisitos

- **Python 3.13** en esta máquina (fuera del PATH):
  `C:\Users\Paul\AppData\Local\Programs\Python\Python313\python.exe`
- Cuenta **IBM Cloud** (trial gratuito de watsonx.ai):
  https://dataplatform.cloud.ibm.com/registration/stepone?context=wx
- **API key** de IAM: https://cloud.ibm.com/iam/apikeys
- **Project ID** de watsonx.ai: ajustes de tu proyecto en watsonx Studio

## Instalación

```powershell
cd tools\watsonx-mcp
C:\Users\Paul\AppData\Local\Programs\Python\Python313\python.exe -m venv venv
venv\Scripts\python -m pip install -r requirements.txt
copy .env.example .env   # completar WATSONX_APIKEY / WATSONX_URL / WATSONX_PROJECT_ID
```

> Estado actual en esta máquina: el `venv/` tiene instalados solo `mcp` y
> `python-dotenv` (arranque ligero). Para generar texto real falta ejecutar el
> `pip install -r requirements.txt` completo (instala `ibm-watsonx-ai==1.3.23`)
> **y** completar `.env` con credenciales reales. Sin eso, el MCP conecta y
> lista tools, pero `generate_text` devuelve un error guiado indicando el paso faltante.

## Probar

```powershell
venv\Scripts\python test_server.py
# o con el MCP Inspector (Node):
npx @anthropic/mcp-inspector venv\Scripts\python.exe ibm_watsonx_mcp_server.py
```

## Registro en OpenCode (este proyecto)

Ya registrado en `SERVITEC-Monorepo/opencode.jsonc` como server local
`ibm-watsonx` (python del `venv/`, `cwd: tools/watsonx-mcp`, `protocol: legacy`).
Verificar con `opencode mcp list`. Cambiar la ruta absoluta del `python.exe`
si se mueve el proyecto o se agrega Python al PATH.

## Seguridad

- `.env` y `venv/` están en `.gitignore` de esta carpeta: nunca commitear la API key.
- El resource `ibm://config/server-info` solo muestra el Project ID truncado.
- Para producción: API key con permisos mínimos, rotación periódica y red/VPC según IBM Cloud.
