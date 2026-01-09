"""
Managed Infrastructure API Routes
"""

from fastapi import APIRouter, Request, HTTPException
import sys
sys.path.append('/home/appdev/claudebuild/backend')

from middleware.auth import get_current_user
from services.managed_infrastructure import managed_infrastructure

router = APIRouter()

@router.get("/api/infrastructure/templates")
async def get_deployment_templates():
    """Get deployment templates"""
    return managed_infrastructure.get_deployment_options()

@router.post("/api/infrastructure/analyze")
async def analyze_project(request: Request):
    """Analyze project for deployment"""
    user = await get_current_user(request)
    data = await request.json()
    project_path = data.get("project_path")
    if not project_path:
        raise HTTPException(status_code=400, detail="project_path required")
    return managed_infrastructure.analyze_project_for_deployment(project_path)

@router.post("/api/infrastructure/create")
async def create_deployment(request: Request):
    """Create managed deployment"""
    user = await get_current_user(request)
    data = await request.json()
    if not data.get("project_id") or not data.get("provider"):
        raise HTTPException(status_code=400, detail="project_id and provider required")
    return managed_infrastructure.create_deployment(
        user["user_id"], data["project_id"], data["provider"], 
        data.get("template"), data.get("options", {})
    )

@router.post("/api/infrastructure/{deployment_id}/deploy")
async def deploy(deployment_id: int, request: Request):
    """Deploy to infrastructure"""
    user = await get_current_user(request)
    return managed_infrastructure.deploy(user["user_id"], deployment_id)

@router.get("/api/infrastructure/{deployment_id}/status")
async def get_status(deployment_id: int, request: Request):
    """Get deployment status"""
    user = await get_current_user(request)
    return managed_infrastructure.get_deployment_status(user["user_id"], deployment_id)

@router.get("/api/infrastructure/deployments")
async def list_deployments(request: Request):
    """List all deployments"""
    user = await get_current_user(request)
    return {"deployments": managed_infrastructure.list_deployments(user["user_id"])}

@router.delete("/api/infrastructure/{deployment_id}")
async def delete_deployment(deployment_id: int, request: Request):
    """Delete deployment"""
    user = await get_current_user(request)
    return managed_infrastructure.delete_deployment(user["user_id"], deployment_id)
