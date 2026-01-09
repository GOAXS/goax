"""
API Routes for AI Features:
- Migration Assistant
- Cost Monitoring
- AI Code Assistant
"""

from fastapi import APIRouter, Request, HTTPException
import sys
sys.path.append('/home/appdev/claudebuild/backend')

from middleware.auth import get_current_user
from services.migration_assistant import migration_assistant
from services.cost_monitoring import cost_monitoring_service
from services.ai_code_assistant import ai_code_assistant

router = APIRouter()

# ==================== MIGRATION ASSISTANT ====================

@router.get("/api/migration/types")
async def get_migration_types():
    """Get available migration types"""
    return {"migrations": migration_assistant.get_available_migrations()}

@router.post("/api/migration/analyze")
async def analyze_source(request: Request):
    """Analyze source project for migration"""
    user = await get_current_user(request)
    data = await request.json()
    return migration_assistant.analyze_source(
        user['user_id'],
        data['source_path'],
        data['platform']
    )

@router.post("/api/migration/start")
async def start_migration(request: Request):
    """Start a migration"""
    user = await get_current_user(request)
    data = await request.json()
    return migration_assistant.start_migration(
        user['user_id'],
        data['source_path'],
        data['source_platform'],
        data['target_platform'],
        data.get('options')
    )

@router.get("/api/migration/{migration_id}/status")
async def get_migration_status(migration_id: int, request: Request):
    """Get migration status"""
    user = await get_current_user(request)
    return migration_assistant.get_migration_status(user['user_id'], migration_id)

@router.get("/api/migrations")
async def list_migrations(request: Request):
    """List user's migrations"""
    user = await get_current_user(request)
    return {"migrations": migration_assistant.list_migrations(user['user_id'])}

# ==================== COST MONITORING ====================

@router.post("/api/costs/connect")
async def connect_billing(request: Request):
    """Connect cloud billing account"""
    user = await get_current_user(request)
    data = await request.json()
    return cost_monitoring_service.connect_billing_account(
        user['user_id'],
        data['provider'],
        data['credentials']
    )

@router.get("/api/costs/summary")
async def get_cost_summary(request: Request, provider: str = None, days: int = 30):
    """Get cost summary"""
    user = await get_current_user(request)
    return cost_monitoring_service.get_cost_summary(user['user_id'], provider, days)

@router.post("/api/costs/budget")
async def create_budget(request: Request):
    """Create a budget"""
    user = await get_current_user(request)
    data = await request.json()
    return cost_monitoring_service.create_budget(
        user['user_id'],
        data['name'],
        data['monthly_limit'],
        data.get('provider'),
        data.get('alert_threshold', 80),
        data.get('alert_email')
    )

@router.get("/api/costs/budgets")
async def get_budgets(request: Request):
    """Get user's budgets"""
    user = await get_current_user(request)
    return {"budgets": cost_monitoring_service.get_budgets(user['user_id'])}

@router.get("/api/costs/alerts")
async def get_alerts(request: Request, unacknowledged_only: bool = False):
    """Get cost alerts"""
    user = await get_current_user(request)
    return {"alerts": cost_monitoring_service.get_alerts(user['user_id'], unacknowledged_only)}

@router.post("/api/costs/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(alert_id: int, request: Request):
    """Acknowledge an alert"""
    user = await get_current_user(request)
    return cost_monitoring_service.acknowledge_alert(user['user_id'], alert_id)

@router.get("/api/costs/suggestions")
async def get_suggestions(request: Request):
    """Get cost optimization suggestions"""
    user = await get_current_user(request)
    return {"suggestions": cost_monitoring_service.get_optimization_suggestions(user['user_id'])}

@router.post("/api/costs/manual")
async def add_manual_cost(request: Request):
    """Add manual cost entry"""
    user = await get_current_user(request)
    data = await request.json()
    return cost_monitoring_service.add_manual_cost(
        user['user_id'],
        data['provider'],
        data['service'],
        data['date'],
        data['cost']
    )

# ==================== AI CODE ASSISTANT ====================

@router.post("/api/ai/analyze-project")
async def analyze_project_context(request: Request):
    """Analyze project for AI context"""
    user = await get_current_user(request)
    data = await request.json()
    return ai_code_assistant.analyze_project_context(data['project_path'])

@router.post("/api/ai/search")
async def search_project(request: Request):
    """Search in project files"""
    user = await get_current_user(request)
    data = await request.json()
    return {"results": ai_code_assistant.search_in_project(
        data['project_path'],
        data['query'],
        data.get('file_pattern')
    )}

@router.post("/api/ai/get-file")
async def get_file_content(request: Request):
    """Get file content"""
    user = await get_current_user(request)
    data = await request.json()
    return ai_code_assistant.get_file_content(data['project_path'], data['file_path'])

@router.post("/api/ai/suggest-fix")
async def suggest_fix(request: Request):
    """Suggest fix for an issue"""
    user = await get_current_user(request)
    data = await request.json()
    return ai_code_assistant.suggest_fix(
        data['project_path'],
        data['file_path'],
        data['issue']
    )

@router.post("/api/ai/generate")
async def generate_code(request: Request):
    """Generate code based on request"""
    user = await get_current_user(request)
    data = await request.json()
    return ai_code_assistant.generate_code(
        data['project_path'],
        data['request'],
        data.get('target_file')
    )

@router.post("/api/ai/conversation/start")
async def start_conversation(request: Request):
    """Start AI conversation"""
    user = await get_current_user(request)
    data = await request.json()
    return ai_code_assistant.start_conversation(user['user_id'], data.get('project_id'))

@router.post("/api/ai/conversation/{conversation_id}/message")
async def add_message(conversation_id: int, request: Request):
    """Add message to conversation"""
    user = await get_current_user(request)
    data = await request.json()
    return ai_code_assistant.add_message(
        conversation_id,
        data['role'],
        data['content'],
        data.get('file_references')
    )

@router.get("/api/ai/conversation/{conversation_id}")
async def get_conversation(conversation_id: int, request: Request):
    """Get conversation"""
    user = await get_current_user(request)
    return ai_code_assistant.get_conversation(conversation_id)
