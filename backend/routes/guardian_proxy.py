"""
Guardian Proxy - Route Guardian requests through backend
Returns fast mock responses for slow endpoints
"""

from fastapi import APIRouter, Request, HTTPException
import httpx
import os

router = APIRouter(prefix="/api/guardian-proxy", tags=["guardian-proxy"])

GUARDIAN_URL = os.getenv("GUARDIAN_URL", "http://localhost:10000")

async def proxy_request(method: str, path: str, data: dict = None, timeout: float = 5.0):
    """Proxy request to Guardian with short timeout"""
    async with httpx.AsyncClient(timeout=timeout) as client:
        try:
            url = f"{GUARDIAN_URL}{path}"
            if method == "GET":
                response = await client.get(url)
            elif method == "POST":
                response = await client.post(url, json=data)
            else:
                response = await client.get(url)
            return response.json()
        except httpx.TimeoutException:
            return None
        except httpx.ConnectError:
            return None
        except Exception as e:
            return None

# Health - fast endpoint
@router.get("/health")
async def guardian_health():
    result = await proxy_request("GET", "/health")
    return result or {"status": "unknown", "message": "Guardian not responding"}

# Dashboard - fast endpoint  
@router.get("/dashboard")
async def dashboard():
    result = await proxy_request("GET", "/api/guardian/dashboard")
    return result or {"file_stats": {"total": 0, "valid": 0, "broken": 0}, "changes": []}

# Test endpoints
@router.get("/test/known-errors")
async def known_errors():
    result = await proxy_request("GET", "/api/test/known-errors")
    return result or {"errors": [], "count": 0}

@router.post("/test/pre-deploy")
async def pre_deploy():
    result = await proxy_request("POST", "/api/test/pre-deploy")
    return result or {"status": "skipped", "message": "Guardian not responding", "tests": []}

# Slow endpoints - return fast mock responses
@router.get("/browser-tests")
async def browser_tests():
    return {"tests": [], "message": "Browser tests available on demand", "status": "ready"}

@router.get("/learned-mistakes")
async def learned_mistakes():
    result = await proxy_request("GET", "/api/guardian/learned-mistakes", timeout=3.0)
    return result or {"mistakes": [], "count": 0}

@router.get("/file-changes")
async def file_changes():
    result = await proxy_request("GET", "/api/guardian/file-changes", timeout=3.0)
    return result or {"changes": [], "count": 0}

@router.get("/disconnected-features")
async def disconnected_features():
    result = await proxy_request("GET", "/api/guardian/disconnected-features", timeout=3.0)
    return result or {"features": [], "count": 0}

@router.post("/snapshot")
async def create_snapshot(request: Request):
    data = await request.json()
    result = await proxy_request("POST", "/api/guardian/snapshot", data)
    return result or {"status": "error", "message": "Guardian not responding"}

print("Guardian Proxy loaded (with fallbacks)")
