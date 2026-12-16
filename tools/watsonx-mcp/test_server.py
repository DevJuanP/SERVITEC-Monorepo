"""
Test automatizado del MCP server de IBM watsonx.ai.
Adaptado del script test_ibm_mcp.py del tutorial oficial de IBM Developer:
https://developer.ibm.com/tutorials/mcp-watsonx/

Uso (con el venv de esta carpeta):
    venv\\Scripts\\python test_server.py
"""

import asyncio
import json
import os
import sys

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SERVER_PATH = os.path.join(BASE_DIR, "ibm_watsonx_mcp_server.py")


async def test_mcp_server():
    """Test MCP server functionality"""

    server_params = StdioServerParameters(
        command=sys.executable,
        args=[SERVER_PATH],
        cwd=BASE_DIR,
    )

    async with stdio_client(server_params) as (read, write):
        async with ClientSession(read, write) as session:

            # Initialize connection
            print("Conectando al IBM watsonx.ai MCP server...")
            await session.initialize()
            print("Conectado correctamente!\n")

            # Test resources
            print("Testing Resources:")
            resources = await session.list_resources()
            for resource in resources.resources:
                print(f"  - {resource.uri}: {resource.description}")

            print("\nLeyendo resource ibm://config/server-info:")
            info = await session.read_resource("ibm://config/server-info")
            texto_info = info[0].text if isinstance(info, (list, tuple)) else info.contents[0].text
            print(texto_info[:400])

            # Test tools
            print("\nTesting Tools:")
            tools = await session.list_tools()
            for tool in tools.tools:
                print(f"  - {tool.name}: {tool.description}")

            # Test text generation (sin credenciales/SDK devuelve error guiado)
            print("\nTesting Text Generation:")
            result = await session.call_tool("generate_text", {
                "prompt": "Explain the benefits of AI in enterprise applications",
                "model_name": "granite-13b-instruct",
                "max_tokens": 100
            })

            response = json.loads(result.content[0].text)
            if response.get("status") == "success":
                print("Generacion de texto exitosa!")
                print(f"Generated: {response['generated_text'][:100]}...")
            else:
                print(f"[error esperado sin credenciales/SDK] {response.get('error')}")


if __name__ == "__main__":
    asyncio.run(test_mcp_server())
