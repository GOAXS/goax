"""
GOAX Task Memory API
100% Memory Solutions Endpoints
"""

from fastapi import APIRouter, Request
from pydantic import BaseModel
from typing import Optional, List, Dict
from services.task_memory import task_memory

router = APIRouter(prefix="/api/tasks", tags=["task-memory"])

# ==================== MODELS ====================

class TaskTreeRegister(BaseModel):
    project_id: str
    tasks: List[Dict]

class TaskUpdate(BaseModel):
    status: str = None
    notes: str = None

class MandatoryContext(BaseModel):
    project_id: str
    key: str
    value: str

class CompletionCheck(BaseModel):
    project_id: str
    message: str

# ==================== ENDPOINTS ====================

@router.get("/health")
async def task_memory_health():
    return {"status": "healthy", "service": "Task Memory System"}

# ---------- 1. TASK TREE ----------

@router.post("/tree/register")
async def register_task_tree(request: TaskTreeRegister):
    """
    Register complete task tree at project start
    
    AI MUST call this when user describes requirements
    """
    return task_memory.register_task_tree(request.project_id, request.tasks)

@router.get("/tree/{project_id}")
async def get_task_tree(project_id: str, include_completed: bool = False):
    """Get full task tree with completion status"""
    return task_memory.get_task_tree(project_id, include_completed)

@router.put("/tree/{project_id}/{task_id}")
async def update_task(project_id: str, task_id: str, request: TaskUpdate):
    """Update task status"""
    return task_memory.update_task(project_id, task_id, request.status, request.notes)

@router.post("/tree/{project_id}/{task_id}/complete")
async def complete_task(project_id: str, task_id: str):
    """Mark task as complete (auto-completes parent if all children done)"""
    return task_memory.complete_task(project_id, task_id)

# ---------- 2. FORCED CONTEXT INJECTION ----------

@router.post("/context/mandatory")
async def set_mandatory_context(request: MandatoryContext):
    """Set context that MUST be in every prompt"""
    return task_memory.set_mandatory_context(request.project_id, request.key, request.value)

@router.get("/context/forced/{project_id}")
async def get_forced_context(project_id: str):
    """
    Get context to inject into EVERY prompt
    
    CRITICAL: Chat system must call this before every AI response
    """
    context = task_memory.get_forced_context(project_id)
    return {"project_id": project_id, "forced_context": context}

# ---------- 3. COMPLETION GATE ----------

@router.post("/gate/check")
async def check_completion_gate(request: CompletionCheck):
    """
    Check if AI can claim completion
    
    CRITICAL: Call this BEFORE showing AI response to user
    If blocked=True, replace AI message with corrected_message
    """
    return task_memory.check_completion_gate(request.project_id, request.message)

# ---------- 4. PERIODIC SUMMARY ----------

@router.get("/summary/{project_id}")
async def get_periodic_summary(project_id: str, message_count: int = 0):
    """Get periodic progress summary (every 10 messages)"""
    summary = task_memory.get_periodic_summary(project_id, message_count)
    return {"project_id": project_id, "summary": summary}

# ---------- 5. TASK PRESERVATION ----------

@router.get("/preserved/{project_id}")
async def get_preserved_tasks(project_id: str):
    """
    Get task list that should NEVER be compressed
    Include this in context even during memory compaction
    """
    preserved = task_memory.get_preserved_tasks(project_id)
    return {"project_id": project_id, "preserved_tasks": preserved}

# ---------- UNIFIED CONTEXT ----------

@router.get("/full-context/{project_id}")
async def get_full_context(project_id: str, message_count: int = 0):
    """
    Get ALL context needed for 100% memory
    
    Call this at START of every AI response generation
    Returns: forced_context, preserved_tasks, periodic_summary, task_tree
    """
    return task_memory.get_full_context(project_id, message_count)

# ---------- QUICK ACTIONS ----------

@router.post("/quick/register-from-text")
async def register_from_text(request: Request):
    """
    Quick registration from plain text task list
    
    Example input:
    {
        "project_id": "my-project",
        "text": "1. Build login\\n2. Build signup\\n3. Add dashboard"
    }
    """
    data = await request.json()
    project_id = data.get("project_id")
    text = data.get("text", "")
    
    # Parse text into tasks
    lines = [l.strip() for l in text.split("\n") if l.strip()]
    tasks = []
    
    for i, line in enumerate(lines):
        # Remove numbering if present
        import re
        clean = re.sub(r'^[\d\.\-\*\•]+\s*', '', line)
        if clean:
            tasks.append({
                "id": str(i + 1),
                "name": clean
            })
    
    if tasks:
        return task_memory.register_task_tree(project_id, tasks)
    return {"error": "No tasks found in text"}

@router.get("/pending/{project_id}")
async def get_pending_tasks(project_id: str, limit: int = 20):
    """Get only pending tasks (quick view)"""
    tree = task_memory.get_task_tree(project_id, include_completed=False)
    pending = [{"id": t["task_id"], "name": t["task_name"]} for t in tree["flat"]][:limit]
    return {
        "project_id": project_id,
        "pending_count": tree["pending"],
        "total_count": tree["total"],
        "pending_tasks": pending
    }


print("✅ Task Memory API endpoints loaded")
