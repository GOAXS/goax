"""
Proxy Middleware - Transparent request proxying for non-admin users
"""
from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
import json

# Import after app initialization to avoid circular imports
proxy_service = None

def get_proxy_service():
    global proxy_service
    if proxy_service is None:
        from services.proxy_service import proxy_service as ps
        proxy_service = ps
    return proxy_service

# Paths that stay on VM
VM_PATHS = {
    '/', '/health', '/docs', '/openapi.json', '/redoc',
    '/api/auth/login', '/api/auth/signup',
    '/api/admin/',
    '/ws/',
}

def is_vm_path(path: str) -> bool:
    """Check if path should be handled by VM"""
    for vm_path in VM_PATHS:
        if path == vm_path or path.startswith(vm_path):
            return True
    return False


class ProxyMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        path = request.url.path
        
        # Always handle VM paths locally
        if is_vm_path(path):
            return await call_next(request)
        
        # Check for auth header
        auth_header = request.headers.get("authorization", "")
        if not auth_header.startswith("Bearer "):
            # No auth, let endpoint handle the error
            return await call_next(request)
        
        # Decode JWT to get user_id (quick check without full validation)
        try:
            import base64
            token = auth_header.split(" ")[1]
            payload_part = token.split(".")[1]
            # Add padding if needed
            payload_part += "=" * (4 - len(payload_part) % 4)
            payload = json.loads(base64.b64decode(payload_part))
            user_id = payload.get("user_id", 1)
        except:
            # Can't decode, let endpoint handle
            return await call_next(request)
        
        # Admin uses VM directly
        if user_id == 1:
            return await call_next(request)
        
        # Regular user - check if they have a container
        ps = get_proxy_service()
        container_url = ps.get_user_container_url(user_id)
        
        if not container_url:
            # No container yet - handle locally (will show limited features)
            # Or return error asking them to wait for container
            return await call_next(request)
        
        # Proxy to container
        headers = dict(request.headers)
        body = await request.body()
        query_string = str(request.query_params) if request.query_params else None
        
        result = await ps.proxy_request(
            user_id=user_id,
            method=request.method,
            path=path,
            headers=headers,
            body=body if body else None,
            query_params=query_string
        )
        
        if result["success"]:
            return Response(
                content=result["body"],
                status_code=result["status_code"],
                headers=result["headers"],
                media_type=result["headers"].get("content-type", "application/json")
            )
        else:
            return JSONResponse(
                status_code=result["status_code"],
                content={"error": result["error"]}
            )
