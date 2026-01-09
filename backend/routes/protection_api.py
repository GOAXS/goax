"""
Code Protection Cycle API Routes
"""

from fastapi import APIRouter, Request, HTTPException
import sys
sys.path.append('/home/appdev/claudebuild/backend')

from middleware.auth import get_current_user
from services.code_protection import code_protection_service

router = APIRouter()

@router.post("/api/protection/start")
async def start_protection_cycle(request: Request):
    """Start a new code protection cycle"""
    user = await get_current_user(request)
    data = await request.json()
    
    project_id = data.get("project_id")
    source_server_id = data.get("source_server_id")
    
    if not project_id:
        raise HTTPException(status_code=400, detail="project_id required")
    
    result = code_protection_service.start_cycle(user["user_id"], project_id, source_server_id)
    return result

@router.post("/api/protection/{cycle_id}/analyze")
async def analyze_code(cycle_id: int, request: Request):
    """Run AI analysis on the code"""
    user = await get_current_user(request)
    return code_protection_service.analyze(user["user_id"], cycle_id)

@router.post("/api/protection/{cycle_id}/plan")
async def create_improvement_plan(cycle_id: int, request: Request):
    """Create improvement plan"""
    user = await get_current_user(request)
    data = await request.json()
    return code_protection_service.create_improvement_plan(user["user_id"], cycle_id, data.get("selected_improvements"))

@router.post("/api/protection/{cycle_id}/apply")
async def apply_improvements(cycle_id: int, request: Request):
    """Apply improvements to staging"""
    user = await get_current_user(request)
    data = await request.json()
    return code_protection_service.apply_improvements(user["user_id"], cycle_id, data.get("improvements"))

@router.post("/api/protection/{cycle_id}/test")
async def run_tests(cycle_id: int, request: Request):
    """Run automated tests"""
    user = await get_current_user(request)
    return code_protection_service.run_tests(user["user_id"], cycle_id)

@router.get("/api/protection/{cycle_id}/diff")
async def get_diff(cycle_id: int, request: Request):
    """Get diff of all changes"""
    user = await get_current_user(request)
    return code_protection_service.get_diff(user["user_id"], cycle_id)

@router.post("/api/protection/{cycle_id}/approve")
async def approve_changes(cycle_id: int, request: Request):
    """Approve changes for deployment"""
    user = await get_current_user(request)
    return code_protection_service.approve(user["user_id"], cycle_id)

@router.post("/api/protection/{cycle_id}/deploy")
async def deploy_changes(cycle_id: int, request: Request):
    """Deploy approved changes"""
    user = await get_current_user(request)
    data = await request.json()
    return code_protection_service.deploy(user["user_id"], cycle_id, data.get("target_server_id"))

@router.post("/api/protection/{cycle_id}/rollback")
async def rollback_changes(cycle_id: int, request: Request):
    """Rollback to previous version"""
    user = await get_current_user(request)
    data = await request.json()
    return code_protection_service.rollback(user["user_id"], cycle_id, data.get("version_id"))

@router.get("/api/protection/{cycle_id}/status")
async def get_cycle_status(cycle_id: int, request: Request):
    """Get cycle status"""
    user = await get_current_user(request)
    return code_protection_service.get_cycle_status(user["user_id"], cycle_id)
