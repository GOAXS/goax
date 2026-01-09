"""
GOAX Projects API - Manage user projects
"""

from fastapi import APIRouter, Request, HTTPException
import os
import sys
import shutil
import json
from datetime import datetime
import sqlite3

sys.path.append('/home/appdev/claudebuild/backend')
from middleware.auth import get_current_user

router = APIRouter()

DB_PATH = "/home/appdev/claudebuild/backend/database.db"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def get_user_projects_dir(user_id: int) -> str:
    return f"/home/appdev/workspaces/user_{user_id}/projects"

def get_staging_dir(user_id: int) -> str:
    return f"/home/appdev/workspaces/user_{user_id}/staging"

# ============ PROJECT CRUD ============

@router.get("/api/projects")
async def list_projects(request: Request):
    """List all projects for current user"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id, name, description, path, created_at, updated_at, is_active
            FROM user_projects 
            WHERE user_id = ? AND is_active = 1
            ORDER BY updated_at DESC
        """, (user_id,))
        
        projects = []
        for row in cursor.fetchall():
            project_path = row['path']
            file_count = 0
            if os.path.exists(project_path):
                file_count = len([f for f in os.listdir(project_path) if not f.startswith('.')])
            
            projects.append({
                "id": row['id'],
                "name": row['name'],
                "description": row['description'],
                "path": row['path'],
                "created_at": row['created_at'],
                "updated_at": row['updated_at'],
                "file_count": file_count
            })
        
        conn.close()
        return {"projects": projects}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e), "projects": []}

@router.get("/api/projects/current")
async def get_current_project(request: Request):
    """Get the currently active project"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        
        conn = get_db()
        cursor = conn.cursor()
        
        # Get most recently updated project
        cursor.execute("""
            SELECT id, name, description, path
            FROM user_projects 
            WHERE user_id = ? AND is_active = 1
            ORDER BY updated_at DESC
            LIMIT 1
        """, (user_id,))
        
        row = cursor.fetchone()
        conn.close()
        
        if row:
            return {
                "id": row['id'],
                "name": row['name'],
                "description": row['description'],
                "path": row['path']
            }
        else:
            return {"name": "No Project", "id": None}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e), "name": "Error"}

@router.post("/api/projects")
async def create_project(request: Request):
    """Create a new project"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        
        data = await request.json()
        name = data.get('name', '').strip()
        description = data.get('description', '')
        
        if not name:
            raise HTTPException(status_code=400, detail="Project name is required")
        
        # Sanitize name for folder
        folder_name = name.lower().replace(' ', '-').replace('_', '-')
        folder_name = ''.join(c for c in folder_name if c.isalnum() or c == '-')
        
        projects_dir = get_user_projects_dir(user_id)
        project_path = os.path.join(projects_dir, folder_name)
        
        # Create project folder
        os.makedirs(project_path, exist_ok=True)
        
        # Create README
        with open(os.path.join(project_path, 'README.md'), 'w') as f:
            f.write(f"# {name}\n\n{description}\n\nCreated with GOAX")
        
        # Insert into database
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO user_projects (user_id, name, description, path)
            VALUES (?, ?, ?, ?)
        """, (user_id, name, description, project_path))
        
        project_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        return {
            "success": True,
            "project": {
                "id": project_id,
                "name": name,
                "description": description,
                "path": project_path
            }
        }
    except HTTPException:
        raise
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=400, detail="Project with this name already exists")
    except Exception as e:
        return {"error": str(e)}

@router.get("/api/projects/{project_id}")
async def get_project(project_id: int, request: Request):
    """Get project details"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT id, name, description, path, created_at, updated_at
            FROM user_projects 
            WHERE id = ? AND user_id = ? AND is_active = 1
        """, (project_id, user_id))
        
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            raise HTTPException(status_code=404, detail="Project not found")
        
        # Get files in project
        files = []
        if os.path.exists(row['path']):
            for f in os.listdir(row['path']):
                if not f.startswith('.'):
                    file_path = os.path.join(row['path'], f)
                    stat = os.stat(file_path)
                    files.append({
                        "name": f,
                        "size": stat.st_size,
                        "modified": stat.st_mtime,
                        "is_dir": os.path.isdir(file_path)
                    })
        
        return {
            "id": row['id'],
            "name": row['name'],
            "description": row['description'],
            "path": row['path'],
            "created_at": row['created_at'],
            "updated_at": row['updated_at'],
            "files": files
        }
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.put("/api/projects/{project_id}")
async def update_project(project_id: int, request: Request):
    """Update project details"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        
        data = await request.json()
        name = data.get('name')
        description = data.get('description')
        
        conn = get_db()
        cursor = conn.cursor()
        
        # Build update query
        updates = []
        params = []
        if name:
            updates.append("name = ?")
            params.append(name)
        if description is not None:
            updates.append("description = ?")
            params.append(description)
        
        updates.append("updated_at = CURRENT_TIMESTAMP")
        params.extend([project_id, user_id])
        
        cursor.execute(f"""
            UPDATE user_projects 
            SET {', '.join(updates)}
            WHERE id = ? AND user_id = ?
        """, params)
        
        conn.commit()
        conn.close()
        
        return {"success": True}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.delete("/api/projects/{project_id}")
async def delete_project(project_id: int, request: Request):
    """Delete a project (soft delete)"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        
        conn = get_db()
        cursor = conn.cursor()
        
        # Soft delete
        cursor.execute("""
            UPDATE user_projects 
            SET is_active = 0, updated_at = CURRENT_TIMESTAMP
            WHERE id = ? AND user_id = ?
        """, (project_id, user_id))
        
        conn.commit()
        conn.close()
        
        return {"success": True}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

# ============ SAVE TO PROJECT ============

@router.post("/api/projects/{project_id}/save-staging")
async def save_staging_to_project(project_id: int, request: Request):
    """Save current staging files to project"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        
        # Verify project belongs to user
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT path FROM user_projects 
            WHERE id = ? AND user_id = ? AND is_active = 1
        """, (project_id, user_id))
        
        row = cursor.fetchone()
        if not row:
            conn.close()
            raise HTTPException(status_code=404, detail="Project not found")
        
        project_path = row['path']
        staging_path = get_staging_dir(user_id)
        
        if not os.path.exists(staging_path):
            raise HTTPException(status_code=400, detail="No staging files to save")
        
        # Copy files from staging to project
        files_copied = []
        for item in os.listdir(staging_path):
            if item.startswith('.'):
                continue
            
            src = os.path.join(staging_path, item)
            dst = os.path.join(project_path, item)
            
            if os.path.isfile(src):
                shutil.copy2(src, dst)
                files_copied.append(item)
            elif os.path.isdir(src):
                if os.path.exists(dst):
                    shutil.rmtree(dst)
                shutil.copytree(src, dst)
                files_copied.append(item + "/")
        
        # Update project timestamp
        cursor.execute("""
            UPDATE user_projects 
            SET updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        """, (project_id,))
        
        conn.commit()
        conn.close()
        
        return {
            "success": True,
            "files_copied": files_copied,
            "project_path": project_path
        }
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

# ============ PROJECT FILES ============

@router.get("/api/projects/{project_id}/files")
async def get_project_files(project_id: int, request: Request):
    """Get file tree for a specific project"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT path FROM user_projects 
            WHERE id = ? AND user_id = ? AND is_active = 1
        """, (project_id, user_id))
        
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            raise HTTPException(status_code=404, detail="Project not found")
        
        project_path = row['path']
        
        def scan_dir(path, depth=0, max_depth=4):
            if depth >= max_depth or not os.path.exists(path):
                return {}
            result = {}
            try:
                for item in sorted(os.listdir(path)):
                    if item.startswith('.'):
                        continue
                    item_path = os.path.join(path, item)
                    if os.path.isdir(item_path):
                        result[item] = scan_dir(item_path, depth + 1, max_depth)
                    else:
                        result[item] = None
            except:
                pass
            return result
        
        tree = scan_dir(project_path)
        
        return {"tree": tree, "path": project_path}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}

@router.post("/api/projects/{project_id}/select")
async def select_project(project_id: int, request: Request):
    """Set project as currently selected (updates timestamp)"""
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
        
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            UPDATE user_projects 
            SET updated_at = CURRENT_TIMESTAMP
            WHERE id = ? AND user_id = ? AND is_active = 1
        """, (project_id, user_id))
        
        conn.commit()
        conn.close()
        
        return {"success": True}
    except HTTPException:
        raise
    except Exception as e:
        return {"error": str(e)}
