from fastapi import APIRouter
from fastapi.responses import Response, HTMLResponse
from pydantic import BaseModel
from typing import Dict, Optional
import os
import json
import time

router = APIRouter()

# Track user activity (tab views)
user_activity = {}  # user_id -> {last_visual_editor: timestamp, last_live_preview: timestamp}

class StagingFiles(BaseModel):
    user_id: int
    project_name: str
    files: Dict[str, str]

class TabActivity(BaseModel):
    user_id: int
    tab: str  # 'visual_editor' or 'live_preview'

# ============ STAGING ENDPOINTS ============

@router.post("/api/staging/save")
async def save_to_staging(data: StagingFiles):
    """Save files to staging area (pre-deploy preview)"""
    staging_dir = f"/home/appdev/workspaces/user_{data.user_id}/staging"
    os.makedirs(staging_dir, exist_ok=True)
    
    # Clear old staging files
    for f in os.listdir(staging_dir):
        filepath = os.path.join(staging_dir, f)
        if os.path.isfile(filepath):
            os.remove(filepath)
    
    # Save new files
    for filename, content in data.files.items():
        filepath = os.path.join(staging_dir, filename)
        with open(filepath, 'w') as f:
            f.write(content)
    
    # Save metadata
    metadata = {
        "project_name": data.project_name,
        "created_at": time.time(),
        "files": list(data.files.keys())
    }
    with open(os.path.join(staging_dir, ".metadata.json"), 'w') as f:
        json.dump(metadata, f)
    
    return {
        "success": True,
        "staging_url": f"/api/preview-staging/{data.user_id}",
        "files": list(data.files.keys())
    }

@router.get("/api/preview-staging/{user_id}")
@router.get("/api/preview-staging/{user_id}/{filepath:path}")
async def serve_staging_preview(user_id: int, filepath: str = "index.html"):
    """Serve staging preview (Visual Editor)"""
    staging_dir = f"/home/appdev/workspaces/user_{user_id}/staging"
    file_path = os.path.join(staging_dir, filepath)
    
    if not os.path.exists(file_path):
        return HTMLResponse(
            content="<html><body style='display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;color:#666;'><div><h2>No staging preview yet</h2><p>Ask Claude to create something!</p></div></body></html>",
            status_code=200
        )
    
    with open(file_path, 'r') as f:
        content = f.read()
    
    if filepath.endswith('.css'):
        return Response(content=content, media_type="text/css")
    elif filepath.endswith('.js'):
        return Response(content=content, media_type="application/javascript")
    else:
        return HTMLResponse(content=content)

@router.get("/api/preview-staging-status/{user_id}")
async def staging_status(user_id: int):
    """Check if staging has content"""
    staging_dir = f"/home/appdev/workspaces/user_{user_id}/staging"
    metadata_path = os.path.join(staging_dir, ".metadata.json")
    
    if os.path.exists(metadata_path):
        with open(metadata_path, 'r') as f:
            metadata = json.load(f)
        return {
            "has_staging": True,
            "project_name": metadata.get("project_name"),
            "files": metadata.get("files", []),
            "created_at": metadata.get("created_at")
        }
    
    return {"has_staging": False, "files": []}

# ============ TAB ACTIVITY TRACKING ============

@router.post("/api/user-activity/tab")
async def track_tab_activity(data: TabActivity):
    """Track when user clicks Visual Editor or Live Preview tabs"""
    if data.user_id not in user_activity:
        user_activity[data.user_id] = {}
    
    user_activity[data.user_id][f"last_{data.tab}"] = time.time()
    return {"tracked": True}

@router.get("/api/user-activity/{user_id}")
async def get_user_activity(user_id: int):
    """Get user's recent tab activity"""
    return user_activity.get(user_id, {})

# ============ DEPLOYED PREVIEW ENDPOINTS ============

@router.get("/api/preview/styles.css")
async def serve_styles():
    return Response(content="/* Default */\nbody{font-family:system-ui,sans-serif;}", media_type="text/css")

@router.get("/api/preview/{user_id}")
@router.get("/api/preview/{user_id}/{filepath:path}")
async def serve_preview(user_id: int, filepath: str = "index.html"):
    """Serve deployed preview (Live Preview)"""
    workspace = f"/home/appdev/workspaces/user_{user_id}"
    
    file_path = os.path.join(workspace, filepath)
    if not os.path.exists(file_path):
        file_path = os.path.join(workspace, "preview", filepath)
    
    if not os.path.exists(file_path):
        return HTMLResponse(content=f"<h1>No preview available</h1><p>Looking for: {filepath}</p>", status_code=404)
    
    with open(file_path, 'r') as f:
        content = f.read()
    
    if filepath.endswith('.css'):
        return Response(content=content, media_type="text/css")
    elif filepath.endswith('.js'):
        return Response(content=content, media_type="application/javascript")
    else:
        return HTMLResponse(content=content)

@router.get("/api/preview-status/{user_id}")
async def preview_status(user_id: int):
    workspace = f"/home/appdev/workspaces/user_{user_id}"
    has_index = os.path.exists(os.path.join(workspace, "index.html"))
    has_preview_dir = os.path.exists(os.path.join(workspace, "preview"))
    
    files = []
    if os.path.exists(workspace):
        for f in os.listdir(workspace):
            if os.path.isfile(os.path.join(workspace, f)):
                files.append(f)
    
    return {
        "has_preview": has_index or has_preview_dir,
        "has_index": has_index,
        "files": files
    }
