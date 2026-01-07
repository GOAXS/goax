"""
Container Management API - Admin only
"""
from fastapi import APIRouter, Request, HTTPException
from middleware.auth import get_current_user
from services.container_manager import container_manager
import sqlite3

router = APIRouter()

def get_db():
    return sqlite3.connect('/home/appdev/claudebuild/backend/database.db')

@router.get("/api/admin/containers")
async def list_containers(request: Request):
    """List all user containers - Admin only"""
    user = await get_current_user(request)
    
    if user["user_id"] != 1:
        raise HTTPException(status_code=403, detail="Admin only")
    
    containers = container_manager.list_all_containers()
    return {"containers": containers}

@router.post("/api/admin/containers/create/{user_id}")
async def create_container(request: Request, user_id: int):
    """Create container for user - Admin only"""
    user = await get_current_user(request)
    
    if user["user_id"] != 1:
        raise HTTPException(status_code=403, detail="Admin only")
    
    # Get user email
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT email FROM users WHERE id = ?", (user_id,))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    
    user_email = row[0]
    
    # Create container
    result = container_manager.create_container(user_id, user_email)
    
    if result["success"]:
        # Update user record
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            UPDATE users 
            SET container_url = ?, container_status = ?, container_id = ?, container_created_at = datetime('now')
            WHERE id = ?
        """, (result["container_url"], "running", result["container_id"], user_id))
        conn.commit()
        conn.close()
    
    return result

@router.get("/api/admin/containers/status/{user_id}")
async def container_status(request: Request, user_id: int):
    """Get container status - Admin only"""
    user = await get_current_user(request)
    
    if user["user_id"] != 1:
        raise HTTPException(status_code=403, detail="Admin only")
    
    return container_manager.get_container_status(user_id)

@router.delete("/api/admin/containers/{user_id}")
async def delete_container(request: Request, user_id: int):
    """Delete user container - Admin only"""
    user = await get_current_user(request)
    
    if user["user_id"] != 1:
        raise HTTPException(status_code=403, detail="Admin only")
    
    result = container_manager.delete_container(user_id)
    
    if result["success"]:
        # Update user record
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("""
            UPDATE users 
            SET container_url = NULL, container_status = 'deleted', container_id = NULL
            WHERE id = ?
        """, (user_id,))
        conn.commit()
        conn.close()
    
    return result
