from middleware.decorators import require_user
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict
from services.memory_manager import memory_manager

router = APIRouter()

class ContextSaveRequest(BaseModel):
    project_id: str
    current_task: Optional[str] = None
    task_description: Optional[str] = None
    modified_files: List[str] = []
    next_steps: List[str] = []
    blockers: List[str] = []

class KnowledgeSaveRequest(BaseModel):
    project_id: str
    category: str
    key: str
    value: str

class ChatRequest(BaseModel):
    message: str
    project_id: str = "goax-brain"
    user_id: int = 1

@require_user
@router.post("/api/memory/context/save")
async def save_context(request: ContextSaveRequest):
    """Save project context"""
    try:
        memory_manager.save_context(
            user_id=1,
            project_id=request.project_id,
            context_data={
                'current_task': request.current_task,
                'task_description': request.task_description,
                'modified_files': request.modified_files,
                'next_steps': request.next_steps,
                'blockers': request.blockers
            }
        )
        return {"status": "success", "message": "Context saved"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@require_user
@router.get("/api/memory/context/{project_id}")
async def get_context(project_id: str, user_id: int = 1):
    """Get project context"""
    try:
        context = memory_manager.load_project_context(user_id, project_id)
        return {"status": "success", "context": context}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@require_user
@router.get("/api/memory/knowledge/{project_id}")
async def get_knowledge(project_id: str, user_id: int = 1):
    """Get project knowledge"""
    try:
        knowledge = memory_manager.load_project_knowledge(user_id, project_id)
        return {"status": "success", "knowledge": knowledge}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@require_user
@router.post("/api/memory/knowledge/save")
async def save_knowledge(request: KnowledgeSaveRequest):
    """Save project knowledge"""
    try:
        conn = memory_manager.get_connection()
        cursor = conn.cursor()
        cursor.execute("""
            INSERT OR REPLACE INTO project_knowledge (user_id, project_id, category, key, value, updated_at)
            VALUES (1, ?, ?, ?, ?, datetime('now'))
        """, (request.project_id, request.category, request.key, request.value))
        conn.commit()
        conn.close()
        return {"status": "success", "message": "Knowledge saved"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@require_user
@router.post("/api/memory/chat")
async def smart_chat(request: ChatRequest):
    """Smart chat with memory triggers"""
    try:
        # Detect trigger
        trigger = memory_manager.detect_trigger(request.message)
        
        if trigger:
            # Build context reminder
            reminder = memory_manager.build_context_reminder(
                trigger,
                request.user_id,
                request.project_id
            )
            
            # Prepend reminder to message
            full_message = reminder + f"User: {request.message}"
            
            return {
                "status": "success",
                "trigger_detected": True,
                "trigger_type": trigger['type'],
                "enhanced_message": full_message,
                "context_tokens": len(full_message.split())  # Rough estimate
            }
        else:
            # Normal message, no context needed
            return {
                "status": "success",
                "trigger_detected": False,
                "enhanced_message": request.message,
                "context_tokens": len(request.message.split())
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
