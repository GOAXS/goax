from fastapi import APIRouter, Request
import sqlite3
import os

router = APIRouter()

def get_db():
    return sqlite3.connect('/home/appdev/claudebuild/backend/database.db')

@router.get("/api/admin/users")
async def get_all_users(request: Request):
    """Get all users (admin only)"""
    # TODO: Add proper admin check
    try:
        conn = get_db()
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, email, created_at, container_status, tier FROM users")
        rows = cursor.fetchall()
        conn.close()
        
        users = []
        for row in rows:
            users.append({
                "id": row[0],
                "name": row[1],
                "email": row[2],
                "created_at": row[3],
                "container_status": row[4],
                "tier": row[5]
            })
        
        return {"users": users}
    except Exception as e:
        return {"error": str(e), "users": []}

@router.get("/api/admin/stats")
async def get_admin_stats(request: Request):
    """Get platform statistics"""
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        # User count
        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]
        
        # Active containers
        cursor.execute("SELECT COUNT(*) FROM users WHERE container_status = 'running'")
        active_containers = cursor.fetchone()[0]
        
        conn.close()
        
        # Workspace size
        workspace_path = "/home/appdev/workspaces"
        total_size = 0
        user_workspaces = 0
        if os.path.exists(workspace_path):
            for item in os.listdir(workspace_path):
                if item.startswith("user_"):
                    user_workspaces += 1
                    item_path = os.path.join(workspace_path, item)
                    for root, dirs, files in os.walk(item_path):
                        for f in files:
                            total_size += os.path.getsize(os.path.join(root, f))
        
        return {
            "users": user_count,
            "active_containers": active_containers,
            "user_workspaces": user_workspaces,
            "total_workspace_size_mb": round(total_size / (1024 * 1024), 2)
        }
    except Exception as e:
        return {"error": str(e)}
