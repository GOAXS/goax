"""
Cloud Provider API Routes
"""

from fastapi import APIRouter, Request, HTTPException
import sys
sys.path.append('/home/appdev/claudebuild/backend')

from middleware.auth import get_current_user
from services.cloud_providers import cloud_providers

router = APIRouter()

@router.get("/api/cloud/providers")
async def list_providers(request: Request):
    """List all available cloud providers"""
    try:
        await get_current_user(request)
        providers = cloud_providers.list_providers()
        return {"providers": providers}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.get("/api/cloud/providers/{provider_id}")
async def get_provider(provider_id: str, request: Request):
    """Get specific provider status"""
    try:
        await get_current_user(request)
        status = cloud_providers.get_provider_status(provider_id)
        return status
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.post("/api/cloud/providers/{provider_id}/connect")
async def connect_provider(provider_id: str, request: Request):
    """Connect to a cloud provider"""
    try:
        await get_current_user(request)
        data = await request.json()
        credentials = data.get("credentials", {})
        
        result = cloud_providers.connect_provider(provider_id, credentials)
        return result
    except HTTPException:
        raise
    except Exception as e:
        return {"success": False, "error": str(e)}

@router.post("/api/cloud/providers/{provider_id}/disconnect")
async def disconnect_provider(provider_id: str, request: Request):
    """Disconnect from a cloud provider"""
    try:
        await get_current_user(request)
        result = cloud_providers.disconnect_provider(provider_id)
        return result
    except HTTPException:
        raise
    except Exception as e:
        return {"success": False, "error": str(e)}

@router.post("/api/cloud/deploy")
async def deploy_project(request: Request):
    """Deploy project to cloud provider"""
    try:
        user = await get_current_user(request)
        data = await request.json()
        
        provider_id = data.get("provider")
        project_id = data.get("project_id")
        options = data.get("options", {})
        
        if not provider_id or not project_id:
            raise HTTPException(status_code=400, detail="provider and project_id required")
        
        # Get project path
        import sqlite3
        conn = sqlite3.connect("/home/appdev/claudebuild/backend/database.db")
        cursor = conn.cursor()
        cursor.execute("SELECT path FROM user_projects WHERE id = ? AND user_id = ?", 
                      (project_id, user["user_id"]))
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            raise HTTPException(status_code=404, detail="Project not found")
        
        project_path = row[0]
        result = cloud_providers.deploy(provider_id, project_path, options)
        return result
    except HTTPException:
        raise
    except Exception as e:
        return {"success": False, "error": str(e)}
