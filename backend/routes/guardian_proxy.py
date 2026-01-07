from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
import aiohttp

router = APIRouter()

GUARDIAN_URL = "http://localhost:10000"

@router.api_route("/api/guardian/{path:path}", methods=["GET", "POST", "PUT", "DELETE"])
async def proxy_guardian(path: str, request: Request):
    """Proxy requests to Guardian service"""
    try:
        async with aiohttp.ClientSession() as session:
            url = f"{GUARDIAN_URL}/api/guardian/{path}"
            method = request.method
            
            if method == "GET":
                async with session.get(url) as resp:
                    data = await resp.json()
                    return JSONResponse(data)
            else:
                body = await request.json() if await request.body() else {}
                async with session.request(method, url, json=body) as resp:
                    data = await resp.json()
                    return JSONResponse(data)
    except Exception as e:
        return JSONResponse({"error": str(e)}, status_code=500)
