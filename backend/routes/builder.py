from middleware.decorators import require_user
from fastapi import APIRouter
import sys
sys.path.append('/home/appdev/claudebuild/backend')
from services.builder_engine import builder

router = APIRouter()

@require_user
@router.post("/api/build")
async def build_feature(request: dict):
    description = request.get("description", "")
    
    if not description:
        return {"status": "error", "message": "No description provided"}
    
    try:
        # Use fullstack builder
        result = await builder.build_fullstack(description)
        return result
    except Exception as e:
        import traceback
        return {
            "status": "error",
            "message": f"Build failed: {str(e)}",
            "trace": traceback.format_exc()
        }

@require_user
@router.get("/api/database/schema")
async def get_schema():
    """Get current database schema"""
    from services.database_service import database
    return database.get_schema()
