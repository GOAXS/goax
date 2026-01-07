from fastapi import APIRouter, Request

router = APIRouter()

@router.get("/api/projects")
async def get_projects():
    """Projects - will be per-container in future"""
    return {"projects": []}

@router.post("/api/projects")
async def create_project():
    """Create project - disabled until container model"""
    return {"status": "disabled", "message": "Projects managed per-container"}

@router.get("/api/projects/current")
async def get_current_project():
    """Current project - disabled until container model"""
    return {"project": None}
