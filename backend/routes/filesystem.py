from fastapi import APIRouter, Request
import os
import sys

# Add backend to path for imports
sys.path.append('/home/appdev/claudebuild/backend')
from middleware.auth import get_current_user, get_user_workspace

router = APIRouter()

def scan_directory(path):
    """Recursively scan directory and return tree structure"""
    if not os.path.exists(path):
        return {}
    
    result = {}
    try:
        for item in sorted(os.listdir(path)):
            if item.startswith('.') or item == 'node_modules' or item == '__pycache__' or item == 'venv':
                continue
            item_path = os.path.join(path, item)
            if os.path.isdir(item_path):
                result[item] = scan_directory(item_path)
            else:
                result[item] = "file"
    except PermissionError:
        pass
    return result

@router.get("/api/filesystem/tree")
async def get_file_tree(request: Request):
    """Get file tree for user workspace (main app)"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        user_workspace = get_user_workspace(user_id)
        tree = {
            "my-project": scan_directory(user_workspace)
        }
    except:
        tree = {"error": "Not authenticated"}
    
    return {"tree": tree}

@router.get("/api/admin/filesystem/tree")
async def get_admin_file_tree(request: Request):
    """Get platform file tree (admin dashboard only)"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        if user_id != 1:
            return {"error": "Admin only", "tree": {}}
        
        project_root = "/home/appdev/claudebuild"
        tree = {
            "frontend": scan_directory(f"{project_root}/frontend/src"),
            "backend": scan_directory(f"{project_root}/backend")
        }
    except:
        tree = {"error": "Not authenticated"}
    
    return {"tree": tree}

@router.get("/api/filesystem/stats")
async def get_file_stats(request: Request):
    """Get workspace file statistics"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        user_workspace = get_user_workspace(user_id)
        
        file_count = 0
        total_size = 0
        
        for root, dirs, files in os.walk(user_workspace):
            dirs[:] = [d for d in dirs if not d.startswith('.')]
            for f in files:
                if not f.startswith('.'):
                    file_count += 1
                    try:
                        total_size += os.path.getsize(os.path.join(root, f))
                    except:
                        pass
        
        return {
            "files": file_count,
            "size": total_size,
            "workspace": user_workspace
        }
    except:
        return {"files": 0, "size": 0}

@router.get("/api/filesystem/read")
async def read_file(path: str, request: Request):
    """Read file from user workspace"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        user_workspace = get_user_workspace(user_id)
        full_path = os.path.join(user_workspace, path)
        
        # Security check
        if not os.path.abspath(full_path).startswith(os.path.abspath(user_workspace)):
            return {"error": "Access denied"}
        
        if os.path.exists(full_path):
            with open(full_path, 'r') as f:
                return {"content": f.read(), "path": path}
        return {"error": "File not found"}
    except Exception as e:
        return {"error": str(e)}

@router.post("/api/filesystem/write")
async def write_file(request: Request):
    """Write file to user workspace"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        user_workspace = get_user_workspace(user_id)
        
        data = await request.json()
        path = data.get('path')
        content = data.get('content')
        
        full_path = os.path.join(user_workspace, path)
        
        # Security check
        if not os.path.abspath(full_path).startswith(os.path.abspath(user_workspace)):
            return {"error": "Access denied"}
        
        os.makedirs(os.path.dirname(full_path), exist_ok=True)
        with open(full_path, 'w') as f:
            f.write(content)
        
        return {"success": True, "path": path}
    except Exception as e:
        return {"error": str(e)}
