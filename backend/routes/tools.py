from middleware.decorators import require_user
from fastapi import APIRouter
import sys
sys.path.append('/home/appdev/claudebuild/backend')
from services.quality_checker import quality_checker
from services.architecture_advisor import architecture_advisor
from services.version_manager import version_manager
import os

router = APIRouter()

@require_user
@router.post("/api/tools/quality-check")
async def run_quality_check():
    """Run compliance and quality checks"""
    
    # Get all component files
    components_dir = "/home/appdev/claudebuild/frontend/src/components"
    code_files = {}
    
    if os.path.exists(components_dir):
        for file in os.listdir(components_dir):
            if file.endswith('.jsx'):
                with open(f"{components_dir}/{file}", 'r') as f:
                    code_files[file] = f.read()
    
    result = await quality_checker.check_compliance(code_files)
    return result

@require_user
@router.get("/api/tools/architecture")
async def get_architecture():
    """Get current architecture analysis"""
    
    # Check if we have cached architecture
    cached = architecture_advisor.get_current_architecture()
    
    if cached:
        return {"status": "success", "architecture": cached, "cached": True}
    
    # Generate new analysis
    result = await architecture_advisor.analyze_architecture()
    return result

@require_user
@router.post("/api/tools/architecture/refresh")
async def refresh_architecture():
    """Regenerate architecture analysis"""
    result = await architecture_advisor.analyze_architecture()
    return result

@require_user
@router.get("/api/tools/versions")
async def get_versions():
    """Get all saved versions"""
    return version_manager.list_versions()

@require_user
@router.post("/api/tools/versions")
async def create_version(version: dict):
    """Create a new version snapshot"""
    name = version.get("name", "Unnamed version")
    description = version.get("description", "")
    return version_manager.create_version(name, description)

@require_user
@router.post("/api/tools/versions/restore")
async def restore_version(version: dict):
    """Restore to a specific version"""
    tag = version.get("tag")
    return version_manager.restore_version(tag)
