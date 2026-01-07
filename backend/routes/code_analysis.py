from middleware.decorators import require_user
from fastapi import APIRouter
from pathlib import Path
import sys

# Add tools directory to path
sys.path.append(str(Path(__file__).parent.parent))

from tools.architecture_analyzer import analyze_project_architecture

router = APIRouter()

@require_user
@router.post("/api/code/analyze")
async def analyze_code():
    """Analyze codebase and generate architecture + planning cards"""
    try:
        project_dir = Path("/home/appdev/user-projects")
        
        if not project_dir.exists() or not any(project_dir.iterdir()):
            return {
                "status": "error",
                "message": "No project files found. Please upload files to analyze."
            }
        
        # Generate architecture
        architecture = await analyze_project_architecture(project_dir)
        
        if not architecture:
            return {
                "status": "error",
                "message": "Could not analyze project structure"
            }
        
        # Generate suggested planning cards based on architecture
        planning_cards = []
        
        if architecture.get("frontend"):
            planning_cards.append({
                "title": "Frontend Development",
                "type": "feature",
                "status": "in-progress",
                "progress": 50,
                "description": f"{architecture['frontend']['tech']} - {architecture['frontend']['files']} files",
                "icon": "⚛️"
            })
        
        if architecture.get("backend"):
            planning_cards.append({
                "title": "Backend API",
                "type": "feature", 
                "status": "in-progress",
                "progress": 60,
                "description": f"{architecture['backend']['tech']} - {architecture['backend']['routes']} routes",
                "icon": "🚀"
            })
        
        if architecture.get("database"):
            planning_cards.append({
                "title": "Database Schema",
                "type": "infrastructure",
                "status": "done",
                "progress": 100,
                "description": f"{architecture['database']['type']} - {architecture['database']['tables']} tables",
                "icon": "🗄️"
            })
        
        for api in architecture.get("apis", []):
            planning_cards.append({
                "title": f"Integrate {api['name']}",
                "type": "feature",
                "status": "planned",
                "progress": 0,
                "description": f"External API integration - {api['type']}",
                "icon": "🔌"
            })
        
        return {
            "status": "success",
            "architecture": architecture,
            "planning_cards": planning_cards,
            "message": f"Analyzed project: Found {len(planning_cards)} components"
        }
        
    except Exception as e:
        return {
            "status": "error",
            "message": str(e)
        }
