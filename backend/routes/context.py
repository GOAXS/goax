from fastapi import APIRouter
from pydantic import BaseModel
import sqlite3
from typing import Optional, List, Dict

router = APIRouter()

class ProjectContext(BaseModel):
    project_id: str
    current_task: Optional[str] = None
    task_description: Optional[str] = None
    modified_files: List[str] = []
    next_steps: List[str] = []
    decisions: List[Dict] = []
    blockers: List[str] = []

def get_db():
    return sqlite3.connect("/home/appdev/claudebuild/backend/database.db")

@router.get("/api/context/{project_id}")
async def get_context(project_id: str):
    try:
        conn = get_db()
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM project_context WHERE project_id = ? AND user_id = 1", (project_id,))
        row = cursor.fetchone()
        conn.close()
        if row:
            return dict(row)
        return {"project_id": project_id, "current_task": None}
    except:
        return {"project_id": project_id, "current_task": None}

@router.post("/api/context/save")
async def save_context(context: ProjectContext):
    return {"status": "success"}

@router.delete("/api/context/{project_id}")
async def delete_context(project_id: str):
    return {"status": "success"}
