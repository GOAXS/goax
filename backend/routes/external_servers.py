"""
External Server API Routes
"""

from fastapi import APIRouter, Request, HTTPException
import sys
sys.path.append('/home/appdev/claudebuild/backend')

from middleware.auth import get_current_user
from services.external_servers import external_server_manager
from services.project_analyzer import project_analyzer

router = APIRouter()

@router.get("/api/external-servers/providers")
async def list_all_providers():
    """List all available providers by category"""
    return external_server_manager.list_all_providers()

@router.get("/api/external-servers/types")
async def list_connection_types():
    """List available connection types (legacy endpoint)"""
    all_providers = external_server_manager.list_all_providers()
    # Flatten for backward compatibility
    types = []
    for category, providers in all_providers.items():
        for p in providers:
            p['category'] = category
            types.append(p)
    return {"types": types}

@router.get("/api/external-servers")
async def list_servers(request: Request):
    """List user's connected platforms"""
    user = await get_current_user(request)
    servers = external_server_manager.list_servers(user["user_id"])
    return {"servers": servers}

@router.post("/api/external-servers")
async def add_server(request: Request):
    """Add a new platform connection"""
    user = await get_current_user(request)
    data = await request.json()
    
    name = data.get("name")
    provider_id = data.get("type") or data.get("provider_id")
    config = data.get("config", {})
    
    if not name or not provider_id:
        raise HTTPException(status_code=400, detail="name and type/provider_id required")
    
    result = external_server_manager.add_server(user["user_id"], name, provider_id, config)
    return result

@router.delete("/api/external-servers/{server_id}")
async def delete_server(server_id: int, request: Request):
    """Delete a platform connection"""
    user = await get_current_user(request)
    result = external_server_manager.delete_server(user["user_id"], server_id)
    return result

@router.post("/api/external-servers/{server_id}/test")
async def test_connection(server_id: int, request: Request):
    """Test connection and discover projects/sites"""
    user = await get_current_user(request)
    result = external_server_manager.test_connection(user["user_id"], server_id)
    return result

@router.get("/api/external-servers/{server_id}/projects")
async def list_provider_projects(server_id: int, request: Request):
    """List all projects/sites from a connected provider"""
    user = await get_current_user(request)
    result = external_server_manager.list_provider_projects(user["user_id"], server_id)
    return result

@router.get("/api/external-servers/savings-calculator")
async def calculate_savings(current_provider: str, monthly_cost: float):
    """Calculate potential savings when migrating"""
    return external_server_manager.get_savings_comparison(current_provider, monthly_cost)

# Project Analysis endpoints
@router.post("/api/projects/{project_id}/analyze")
async def analyze_project(project_id: int, request: Request):
    """Analyze an imported project"""
    user = await get_current_user(request)
    
    import sqlite3
    conn = sqlite3.connect("/home/appdev/claudebuild/backend/database.db")
    cursor = conn.cursor()
    cursor.execute(
        "SELECT path FROM user_projects WHERE id = ? AND user_id = ?",
        (project_id, user["user_id"])
    )
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=404, detail="Project not found")
    
    project_path = row[0]
    analysis = project_analyzer.analyze_project(project_path)
    
    return analysis
