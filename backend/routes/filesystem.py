"""
GOAX Filesystem - Control Plane
- Admin: Direct VM access
- Users: Containerized isolated environments
"""

from fastapi import APIRouter, Request, UploadFile, File, Form, HTTPException
from fastapi.responses import FileResponse, StreamingResponse
import os
import sys
import shutil
import zipfile
import io
import json
from datetime import datetime
from typing import List, Optional

sys.path.append('/home/appdev/claudebuild/backend')
from middleware.auth import get_current_user, get_user_workspace

router = APIRouter()

# ============ HELPERS ============

def get_workspace_path(user_id: int, project_id: int = None) -> str:
    """Get workspace path - staging or specific project"""
    if project_id:
        # Get project path from database
        import sqlite3
        conn = sqlite3.connect("/home/appdev/claudebuild/backend/database.db")
        cursor = conn.cursor()
        cursor.execute("SELECT path FROM user_projects WHERE id = ? AND user_id = ?", (project_id, user_id))
        row = cursor.fetchone()
        conn.close()
        if row:
            return row[0]
    # Default to staging
    return f"/home/appdev/workspaces/user_{user_id}/staging"

def ensure_user_workspace(user_id: int) -> str:
    """Ensure user workspace exists"""
    workspace = get_workspace_path(user_id)
    os.makedirs(workspace, exist_ok=True)
    return workspace

def is_safe_path(base_path: str, user_path: str) -> bool:
    """Security check - prevent path traversal"""
    abs_base = os.path.abspath(base_path)
    abs_path = os.path.abspath(os.path.join(base_path, user_path))
    return abs_path.startswith(abs_base)

def scan_directory(path: str, max_depth: int = 4, current_depth: int = 0) -> dict:
    """Recursively scan directory and return tree structure"""
    if current_depth >= max_depth or not os.path.exists(path):
        return {}
    
    result = {}
    try:
        for item in sorted(os.listdir(path)):
            if item.startswith('.') or item in ['node_modules', 'venv', '__pycache__', 'dist', 'build', '.git']:
                continue
            
            item_path = os.path.join(path, item)
            if os.path.isdir(item_path):
                result[item] = scan_directory(item_path, max_depth, current_depth + 1)
            else:
                result[item] = None  # Simple file marker
    except PermissionError:
        pass
    return result

def format_size(size_bytes: int) -> str:
    """Format bytes to human readable"""
    for unit in ['B', 'KB', 'MB', 'GB']:
        if size_bytes < 1024:
            return f"{size_bytes:.1f} {unit}"
        size_bytes /= 1024
    return f"{size_bytes:.1f} TB"

# ============ FILE TREE ============
@router.get("/api/filesystem/health")
async def filesystem_health():
    return {"status": "healthy", "service": "File System"}


@router.get("/api/filesystem/tree")
async def get_file_tree(request: Request, project_id: int = None):
    """Get file tree for user workspace or specific project"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        
        if project_id:
            workspace = get_workspace_path(user_id, project_id)
        else:
            workspace = ensure_user_workspace(user_id)
        
        tree = scan_directory(workspace)
        
        return {"tree": tree, "workspace": workspace, "project_id": project_id}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e), "tree": {}}

@router.get("/api/admin/filesystem/tree")
async def get_admin_file_tree(request: Request):
    """Get full platform file tree (admin only)"""
    try:
        user = await get_current_user(request)
        if user["user_id"] != 1:
            raise HTTPException(status_code=403, detail="Admin only")
        
        workspace = "/home/appdev/claudebuild"
        tree = {
            "frontend": scan_directory(f"{workspace}/frontend/src"),
            "backend": scan_directory(f"{workspace}/backend"),
            "guardian": scan_directory("/home/appdev/guardian", max_depth=2)
        }
        return {"tree": tree}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e), "tree": {}}

# ============ FILE OPERATIONS ============

@router.get("/api/filesystem/read")
async def read_file(path: str, request: Request):
    """Read file content"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        if not is_safe_path(workspace, path):
            raise HTTPException(status_code=403, detail="Access denied")
        
        full_path = os.path.join(workspace, path)
        
        if not os.path.exists(full_path):
            raise HTTPException(status_code=404, detail="File not found")
        
        if os.path.isdir(full_path):
            raise HTTPException(status_code=400, detail="Path is a directory")
        
        if os.path.getsize(full_path) > 1024 * 1024:
            raise HTTPException(status_code=400, detail="File too large (max 1MB)")
        
        with open(full_path, 'r', errors='replace') as f:
            content = f.read()
        
        stat = os.stat(full_path)
        return {"content": content, "path": path, "size": stat.st_size, "modified": stat.st_mtime}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.post("/api/filesystem/write")
async def write_file(request: Request):
    """Write file content"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        data = await request.json()
        path = data.get('path', '')
        content = data.get('content', '')
        
        if not is_safe_path(workspace, path):
            raise HTTPException(status_code=403, detail="Access denied")
        
        full_path = os.path.join(workspace, path)
        os.makedirs(os.path.dirname(full_path), exist_ok=True)
        
        with open(full_path, 'w') as f:
            f.write(content)
        
        return {"success": True, "path": path}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.post("/api/filesystem/rename")
async def rename_file(request: Request):
    """Rename file or folder"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        data = await request.json()
        old_path = data.get('oldPath', '')
        new_name = data.get('newName', '')
        
        if not is_safe_path(workspace, old_path):
            raise HTTPException(status_code=403, detail="Access denied")
        
        full_old_path = os.path.join(workspace, old_path)
        new_path = os.path.join(os.path.dirname(full_old_path), new_name)
        
        if not os.path.exists(full_old_path):
            raise HTTPException(status_code=404, detail="File not found")
        
        os.rename(full_old_path, new_path)
        return {"success": True, "newPath": os.path.relpath(new_path, workspace)}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.post("/api/filesystem/move")
async def move_file(request: Request):
    """Move file to another folder"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        data = await request.json()
        source_path = data.get('path', '')
        dest_folder = data.get('destFolder', '')
        
        if not is_safe_path(workspace, source_path) or not is_safe_path(workspace, dest_folder):
            raise HTTPException(status_code=403, detail="Access denied")
        
        full_source = os.path.join(workspace, source_path)
        full_dest_folder = os.path.join(workspace, dest_folder)
        filename = os.path.basename(full_source)
        full_dest = os.path.join(full_dest_folder, filename)
        
        os.makedirs(full_dest_folder, exist_ok=True)
        shutil.move(full_source, full_dest)
        
        return {"success": True, "newPath": os.path.relpath(full_dest, workspace)}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.post("/api/filesystem/copy")
async def copy_file(request: Request):
    """Copy file or folder"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        data = await request.json()
        source_path = data.get('path', '')
        dest_path = data.get('destPath', '')
        
        if not dest_path:
            name, ext = os.path.splitext(source_path)
            dest_path = f"{name}-copy{ext}"
        
        if not is_safe_path(workspace, source_path) or not is_safe_path(workspace, dest_path):
            raise HTTPException(status_code=403, detail="Access denied")
        
        full_source = os.path.join(workspace, source_path)
        full_dest = os.path.join(workspace, dest_path)
        
        if os.path.isdir(full_source):
            shutil.copytree(full_source, full_dest)
        else:
            os.makedirs(os.path.dirname(full_dest), exist_ok=True)
            shutil.copy2(full_source, full_dest)
        
        return {"success": True, "newPath": dest_path}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.post("/api/filesystem/delete")
async def delete_file(request: Request):
    """Delete file or folder"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        data = await request.json()
        path = data.get('path', '')
        
        if not is_safe_path(workspace, path):
            raise HTTPException(status_code=403, detail="Access denied")
        
        full_path = os.path.join(workspace, path)
        
        if not os.path.exists(full_path):
            raise HTTPException(status_code=404, detail="File not found")
        
        if os.path.isdir(full_path):
            shutil.rmtree(full_path)
        else:
            os.remove(full_path)
        
        return {"success": True}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.post("/api/filesystem/create-folder")
async def create_folder(request: Request):
    """Create new folder"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        data = await request.json()
        path = data.get('path', '')
        
        if not is_safe_path(workspace, path):
            raise HTTPException(status_code=403, detail="Access denied")
        
        full_path = os.path.join(workspace, path)
        os.makedirs(full_path, exist_ok=True)
        
        return {"success": True, "path": path}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.post("/api/filesystem/create-file")
async def create_file(request: Request):
    """Create new file"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        data = await request.json()
        path = data.get('path', '')
        content = data.get('content', '')
        
        if not is_safe_path(workspace, path):
            raise HTTPException(status_code=403, detail="Access denied")
        
        full_path = os.path.join(workspace, path)
        os.makedirs(os.path.dirname(full_path), exist_ok=True)
        
        with open(full_path, 'w') as f:
            f.write(content)
        
        return {"success": True, "path": path}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

# ============ UPLOAD ============

@router.post("/api/filesystem/upload")
async def upload_file(request: Request, file: UploadFile = File(...), path: str = Form(default="")):
    """Upload a file"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        dest_path = os.path.join(path, file.filename) if path else file.filename
        
        if not is_safe_path(workspace, dest_path):
            raise HTTPException(status_code=403, detail="Access denied")
        
        full_path = os.path.join(workspace, dest_path)
        os.makedirs(os.path.dirname(full_path), exist_ok=True)
        
        content = await file.read()
        with open(full_path, 'wb') as f:
            f.write(content)
        
        return {"success": True, "path": dest_path, "size": len(content)}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

# ============ DOWNLOAD ============

@router.get("/api/filesystem/download")
async def download_file(path: str, request: Request):
    """Download a single file"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        if not is_safe_path(workspace, path):
            raise HTTPException(status_code=403, detail="Access denied")
        
        full_path = os.path.join(workspace, path)
        
        if not os.path.exists(full_path):
            raise HTTPException(status_code=404, detail="File not found")
        
        if os.path.isdir(full_path):
            raise HTTPException(status_code=400, detail="Use download-folder for directories")
        
        return FileResponse(full_path, media_type='application/octet-stream', filename=os.path.basename(full_path))
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.get("/api/filesystem/download-folder")
async def download_folder(path: str, request: Request):
    """Download folder as ZIP"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        if not is_safe_path(workspace, path):
            raise HTTPException(status_code=403, detail="Access denied")
        
        full_path = os.path.join(workspace, path)
        
        if not os.path.exists(full_path):
            raise HTTPException(status_code=404, detail="Folder not found")
        
        if not os.path.isdir(full_path):
            raise HTTPException(status_code=400, detail="Not a directory")
        
        zip_buffer = io.BytesIO()
        with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
            for root, dirs, files in os.walk(full_path):
                dirs[:] = [d for d in dirs if not d.startswith('.') and d not in ['node_modules', '__pycache__']]
                for file in files:
                    if not file.startswith('.'):
                        file_path = os.path.join(root, file)
                        arcname = os.path.relpath(file_path, full_path)
                        zip_file.write(file_path, arcname)
        
        zip_buffer.seek(0)
        folder_name = os.path.basename(full_path) or "project"
        
        return StreamingResponse(zip_buffer, media_type='application/zip',
                                 headers={'Content-Disposition': f'attachment; filename="{folder_name}.zip"'})
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

# ============ SEARCH ============

@router.get("/api/filesystem/search")
async def search_files(q: str, request: Request, path: str = ""):
    """Search files by name or content"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        search_path = os.path.join(workspace, path) if path else workspace
        
        if not is_safe_path(workspace, path):
            raise HTTPException(status_code=403, detail="Access denied")
        
        results = []
        query_lower = q.lower()
        
        for root, dirs, files in os.walk(search_path):
            dirs[:] = [d for d in dirs if not d.startswith('.') and d not in ['node_modules', '__pycache__', '.git']]
            
            for file in files:
                if file.startswith('.'):
                    continue
                
                file_path = os.path.join(root, file)
                rel_path = os.path.relpath(file_path, workspace)
                
                if query_lower in file.lower():
                    results.append({"path": rel_path, "name": file, "match": "filename"})
                    continue
                
                try:
                    if os.path.getsize(file_path) < 100 * 1024:
                        with open(file_path, 'r', errors='ignore') as f:
                            content = f.read()
                            if query_lower in content.lower():
                                lines = content.split('\n')
                                for i, line in enumerate(lines):
                                    if query_lower in line.lower():
                                        results.append({
                                            "path": rel_path, "name": file, "match": "content",
                                            "line": i + 1, "preview": line.strip()[:100]
                                        })
                                        break
                except:
                    pass
                
                if len(results) >= 50:
                    break
            if len(results) >= 50:
                break
        
        return {"results": results, "query": q, "count": len(results)}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

# ============ FILE INFO & STATS ============

@router.get("/api/filesystem/info")
async def get_file_info(path: str, request: Request):
    """Get file/folder metadata"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        if not is_safe_path(workspace, path):
            raise HTTPException(status_code=403, detail="Access denied")
        
        full_path = os.path.join(workspace, path)
        
        if not os.path.exists(full_path):
            raise HTTPException(status_code=404, detail="Not found")
        
        stat = os.stat(full_path)
        info = {
            "path": path, "name": os.path.basename(full_path),
            "isDirectory": os.path.isdir(full_path),
            "size": stat.st_size, "created": stat.st_ctime, "modified": stat.st_mtime,
            "permissions": oct(stat.st_mode)[-3:]
        }
        
        if os.path.isdir(full_path):
            items = os.listdir(full_path)
            info["itemCount"] = len(items)
        else:
            _, ext = os.path.splitext(full_path)
            info["extension"] = ext
        
        return info
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.get("/api/filesystem/stats")
async def get_workspace_stats(request: Request):
    """Get workspace statistics"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        total_files = 0
        total_folders = 0
        total_size = 0
        file_types = {}
        recent_files = []
        
        for root, dirs, files in os.walk(workspace):
            dirs[:] = [d for d in dirs if not d.startswith('.') and d not in ['node_modules', '__pycache__', '.git', 'venv']]
            total_folders += len(dirs)
            
            for file in files:
                if file.startswith('.'):
                    continue
                
                file_path = os.path.join(root, file)
                rel_path = os.path.relpath(file_path, workspace)
                
                try:
                    stat = os.stat(file_path)
                    total_files += 1
                    total_size += stat.st_size
                    
                    _, ext = os.path.splitext(file)
                    ext = ext.lower() or 'no-ext'
                    file_types[ext] = file_types.get(ext, 0) + 1
                    
                    recent_files.append({"path": rel_path, "name": file, "modified": stat.st_mtime})
                except:
                    pass
        
        recent_files.sort(key=lambda x: x['modified'], reverse=True)
        recent_files = recent_files[:10]
        
        return {
            "totalFiles": total_files, "totalFolders": total_folders,
            "totalSize": total_size, "totalSizeFormatted": format_size(total_size),
            "fileTypes": file_types, "recentFiles": recent_files, "workspace": workspace
        }
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

# ============ BULK OPERATIONS ============

@router.post("/api/filesystem/bulk-delete")
async def bulk_delete(request: Request):
    """Delete multiple files/folders"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        data = await request.json()
        paths = data.get('paths', [])
        
        deleted = []
        errors = []
        
        for path in paths:
            if not is_safe_path(workspace, path):
                errors.append({"path": path, "error": "Access denied"})
                continue
            
            full_path = os.path.join(workspace, path)
            try:
                if os.path.isdir(full_path):
                    shutil.rmtree(full_path)
                else:
                    os.remove(full_path)
                deleted.append(path)
            except Exception as e:
                errors.append({"path": path, "error": str(e)})
        
        return {"deleted": deleted, "errors": errors}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.post("/api/filesystem/bulk-move")
async def bulk_move(request: Request):
    """Move multiple files to a folder"""
    try:
        user = await get_current_user(request)
        workspace = get_workspace_path(user["user_id"])
        
        data = await request.json()
        paths = data.get('paths', [])
        dest_folder = data.get('destFolder', '')
        
        if not is_safe_path(workspace, dest_folder):
            raise HTTPException(status_code=403, detail="Access denied")
        
        full_dest = os.path.join(workspace, dest_folder)
        os.makedirs(full_dest, exist_ok=True)
        
        moved = []
        errors = []
        
        for path in paths:
            if not is_safe_path(workspace, path):
                errors.append({"path": path, "error": "Access denied"})
                continue
            
            full_source = os.path.join(workspace, path)
            filename = os.path.basename(full_source)
            new_path = os.path.join(full_dest, filename)
            
            try:
                shutil.move(full_source, new_path)
                moved.append({"from": path, "to": os.path.relpath(new_path, workspace)})
            except Exception as e:
                errors.append({"path": path, "error": str(e)})
        
        return {"moved": moved, "errors": errors}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

# ============ PROJECTS ============

@router.get("/api/filesystem/projects")
async def get_projects(request: Request):
    """Get user's projects"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        
        if user_id == 1:
            return {"projects": [{"id": "goax-platform", "name": "GOAX Platform", "path": "/home/appdev/claudebuild", "type": "control-plane"}]}
        else:
            workspace = get_workspace_path(user_id)
            projects = []
            if os.path.exists(workspace):
                for item in os.listdir(workspace):
                    item_path = os.path.join(workspace, item)
                    if os.path.isdir(item_path) and not item.startswith('.'):
                        stat = os.stat(item_path)
                        projects.append({"id": item, "name": item, "path": item, "modified": stat.st_mtime, "type": "user-project"})
            return {"projects": projects}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e), "projects": []}

@router.post("/api/filesystem/clone-template")
async def clone_template(request: Request):
    """Clone a template to create new project"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        
        if user_id == 1:
            raise HTTPException(status_code=400, detail="Admin cannot clone templates")
        
        data = await request.json()
        template_name = data.get('template', 'basic')
        project_name = data.get('projectName', 'my-project')
        
        workspace = get_workspace_path(user_id)
        project_path = os.path.join(workspace, project_name)
        
        if os.path.exists(project_path):
            raise HTTPException(status_code=400, detail="Project already exists")
        
        templates_dir = "/home/appdev/claudebuild/templates"
        template_path = os.path.join(templates_dir, template_name)
        
        if os.path.exists(template_path):
            shutil.copytree(template_path, project_path)
        else:
            os.makedirs(f"{project_path}/frontend/src/components", exist_ok=True)
            os.makedirs(f"{project_path}/backend/routes", exist_ok=True)
            with open(f"{project_path}/README.md", 'w') as f:
                f.write(f"# {project_name}\n\nCreated with GOAX")
        
        return {"success": True, "projectPath": project_path}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.get("/api/filesystem/health")
async def filesystem_health():
    """Health check endpoint - no auth required"""
    return {"status": "healthy", "service": "filesystem"}
