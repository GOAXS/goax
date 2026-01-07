"""
Proxy Routes - Admin metrics and status
The actual proxying is done by the middleware
"""
from fastapi import APIRouter, Request, HTTPException
from middleware.auth import get_current_user
from services.proxy_service import proxy_service

router = APIRouter()

@router.get("/api/admin/proxy/metrics")
async def get_proxy_metrics(request: Request):
    """Get proxy metrics - Admin only"""
    user = await get_current_user(request)
    
    if user["user_id"] != 1:
        raise HTTPException(status_code=403, detail="Admin only")
    
    return proxy_service.get_metrics()

@router.post("/api/admin/proxy/clear-cache/{user_id}")
async def clear_user_cache(request: Request, user_id: int):
    """Clear cached container URL for user - Admin only"""
    user = await get_current_user(request)
    
    if user["user_id"] != 1:
        raise HTTPException(status_code=403, detail="Admin only")
    
    proxy_service.clear_user_cache(user_id)
    return {"status": "cache cleared", "user_id": user_id}
