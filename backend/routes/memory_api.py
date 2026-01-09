"""
GOAX Smart Memory API
Provides endpoints for memory retrieval and context building
"""

from fastapi import APIRouter, Request
from pydantic import BaseModel
from typing import Optional, List
from services.tiered_memory import tiered_memory

router = APIRouter()

class ContextRequest(BaseModel):
    user_id: int = 1
    message: str
    project_id: str = "default"

class LearnRequest(BaseModel):
    user_id: int = 1
    category: str  # preference, decision, architecture, fact
    key: str
    value: str
    project_id: str = "default"

class TaskRequest(BaseModel):
    user_id: int = 1
    task_name: str
    description: str = ""
    project_id: str = "default"

class ActionRequest(BaseModel):
    user_id: int = 1
    action_type: str
    file_path: str = ""
    details: dict = {}

@router.get("/api/memory/health")
async def memory_health():
    return {"status": "healthy", "service": "GOAX Memory System"}

@router.post("/api/memory/context")
async def get_context(request: ContextRequest):
    """Get smart context for Claude based on message"""
    context = tiered_memory.build_context_for_claude(
        request.user_id, 
        request.message, 
        request.project_id
    )
    return {
        "context": context,
        "message": request.message,
        "tokens_estimate": len(context.split())
    }

@router.post("/api/memory/search")
async def search_memories(request: ContextRequest):
    """Search all memory layers"""
    results = tiered_memory.search_memories(
        request.user_id,
        request.message,
        limit=10
    )
    return {"results": results, "query": request.message}

@router.get("/api/memory/task/{user_id}")
async def get_active_task(user_id: int):
    """Get user's active task"""
    task = tiered_memory.get_active_task(user_id)
    return {"task": task}

@router.post("/api/memory/task/start")
async def start_task(request: TaskRequest):
    """Start tracking a new task"""
    tiered_memory.start_task(
        request.user_id,
        request.task_name,
        request.description,
        request.project_id
    )
    return {"status": "started", "task": request.task_name}

@router.post("/api/memory/task/complete")
async def complete_task(request: Request):
    """Complete current task"""
    data = await request.json()
    user_id = data.get("user_id", 1)
    tiered_memory.complete_task(user_id)
    return {"status": "completed"}

@router.post("/api/memory/learn")
async def learn(request: LearnRequest):
    """Learn something about user/project"""
    tiered_memory.learn(
        request.user_id,
        request.category,
        request.key,
        request.value,
        request.project_id
    )
    return {"status": "learned", "category": request.category, "key": request.key}

@router.post("/api/memory/action")
async def log_action(request: ActionRequest):
    """Log a recent action"""
    tiered_memory.log_action(
        request.user_id,
        request.action_type,
        {"file": request.file_path, **request.details}
    )
    return {"status": "logged", "action": request.action_type}

@router.get("/api/memory/actions/{user_id}")
async def get_actions(user_id: int, limit: int = 5):
    """Get recent actions"""
    actions = tiered_memory.get_recent_actions(user_id, limit)
    return {"actions": actions}

@router.get("/api/memory/knowledge/{user_id}")
async def get_knowledge(user_id: int, project_id: str = "default"):
    """Get user's permanent knowledge"""
    knowledge = tiered_memory.get_frozen(user_id, project_id)
    return {"knowledge": knowledge}

@router.get("/api/memory/messages/{user_id}")
async def get_messages(user_id: int, limit: int = 50):
    """Get recent messages (super hot memory)"""
    messages = tiered_memory.get_super_hot(user_id, limit)
    return {"messages": messages, "count": len(messages)}

@router.get("/api/memory/full-context/{user_id}")
async def get_full_context(user_id: int, message: str = "", project_id: str = "default"):
    """Get complete memory context for Claude"""
    task = tiered_memory.get_active_task(user_id)
    actions = tiered_memory.get_recent_actions(user_id, 5)
    knowledge = tiered_memory.get_frozen(user_id, project_id)
    search_results = tiered_memory.search_memories(user_id, message, 5) if message else []
    
    return {
        "active_task": task,
        "recent_actions": actions,
        "knowledge": knowledge,
        "relevant_memories": search_results,
        "context_string": tiered_memory.build_context_for_claude(user_id, message, project_id)
    }

# Design Style endpoints
from services.design_styles import DESIGN_STYLES, get_style_guide, list_styles

@router.get("/api/design/styles")
async def get_design_styles():
    """List all available design styles"""
    return {"styles": list_styles()}

@router.get("/api/design/style/{style_name}")
async def get_design_style(style_name: str):
    """Get details for a specific design style"""
    style = get_style_guide(style_name)
    return {"style": style}

# Application Template endpoints
from services.app_templates import APP_TEMPLATES, get_app_template, list_app_templates, get_app_prompt

@router.get("/api/templates/apps")
async def get_app_templates():
    """List all available application templates"""
    return {"templates": list_app_templates()}

@router.get("/api/templates/app/{template_name}")
async def get_template(template_name: str):
    """Get details for a specific app template"""
    template = get_app_template(template_name)
    if not template:
        return {"error": "Template not found"}
    return {"template": template}

@router.get("/api/templates/app/{template_name}/prompt")
async def get_template_prompt(template_name: str):
    """Get the prompt for building an app"""
    prompt = get_app_prompt(template_name)
    return {"prompt": prompt}

from services.app_templates import INDUSTRY_FEATURES, detect_industry, list_industries, generate_custom_app_prompt

@router.get("/api/templates/industries")
async def get_industries():
    """List all industry-specific templates"""
    return {"industries": list_industries()}

@router.post("/api/templates/generate")
async def generate_template(request: Request):
    """Generate custom app template from description"""
    data = await request.json()
    description = data.get("description", "")
    
    industry = detect_industry(description)
    prompt = generate_custom_app_prompt(description)
    
    return {
        "detected_industry": industry.get("name") if industry else "Custom",
        "prompt": prompt,
        "suggested_pages": industry.get("common_pages") if industry else [],
        "suggested_features": industry.get("features") if industry else []
    }

# Marketing & SEO endpoints
from services.marketing_seo import (
    get_seo_prompt, detect_page_type, get_marketing_checklist, 
    list_page_types, PAGE_TYPES, MARKETING_ELEMENTS
)

@router.get("/api/marketing/page-types")
async def get_page_types():
    """List all page types with SEO guidance"""
    return {"page_types": list_page_types()}

@router.get("/api/marketing/checklist")
async def get_checklist():
    """Get SEO, GEO, and conversion checklists"""
    return get_marketing_checklist()

@router.get("/api/marketing/seo/{page_type}")
async def get_seo_guide(page_type: str):
    """Get SEO prompt for a page type"""
    prompt = get_seo_prompt(page_type)
    return {"page_type": page_type, "prompt": prompt}

@router.get("/api/marketing/elements")
async def get_marketing_elements():
    """Get marketing element guidelines"""
    return {"elements": MARKETING_ELEMENTS}

from services.marketing_seo import (
    get_full_website_prompt, get_social_platforms, 
    get_website_checklist, get_integrations,
    ACCESSIBILITY_GUIDELINES, PERFORMANCE_GUIDELINES
)

@router.get("/api/marketing/social-platforms")
async def social_platforms():
    """Get social media platform info"""
    return {"platforms": get_social_platforms()}

@router.get("/api/marketing/website-checklist")
async def website_checklist():
    """Get complete website launch checklist"""
    return {"checklist": get_website_checklist()}

@router.get("/api/marketing/integrations")
async def integrations():
    """Get common integration options"""
    return {"integrations": get_integrations()}

@router.get("/api/marketing/accessibility")
async def accessibility():
    """Get accessibility guidelines"""
    return {"guidelines": ACCESSIBILITY_GUIDELINES}

@router.get("/api/marketing/performance")
async def performance():
    """Get performance guidelines"""
    return {"guidelines": PERFORMANCE_GUIDELINES}

@router.get("/api/marketing/full-guide")
async def full_guide():
    """Get complete website optimization guide"""
    return {"guide": get_full_website_prompt()}

# ============ GIT INTEGRATION (via Guardian) ============
import requests

GUARDIAN_URL = "http://localhost:10000"

@router.get("/api/git/status")
async def git_status_proxy():
    """Get git status from Guardian"""
    try:
        resp = requests.get(f"{GUARDIAN_URL}/api/git/status", timeout=10)
        return resp.json()
    except Exception as e:
        return {"error": str(e)}

@router.post("/api/git/commit")
async def git_commit_proxy(request: Request):
    """Commit via Guardian"""
    try:
        data = await request.json()
        resp = requests.post(f"{GUARDIAN_URL}/api/git/commit", json=data, timeout=30)
        return resp.json()
    except Exception as e:
        return {"error": str(e)}

@router.get("/api/git/history")
async def git_history_proxy(limit: int = 20):
    """Get git history from Guardian"""
    try:
        resp = requests.get(f"{GUARDIAN_URL}/api/git/history", params={"limit": limit}, timeout=10)
        return resp.json()
    except Exception as e:
        return {"error": str(e)}

@router.post("/api/git/rollback")
async def git_rollback_proxy(request: Request):
    """Rollback via Guardian"""
    try:
        data = await request.json()
        resp = requests.post(f"{GUARDIAN_URL}/api/git/rollback", json=data, timeout=30)
        return resp.json()
    except Exception as e:
        return {"error": str(e)}
