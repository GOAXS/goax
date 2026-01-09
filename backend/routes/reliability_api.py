"""
GOAX AI Reliability API
Endpoints for feature tracking, verification, and claim checking
"""

from fastapi import APIRouter, Request
from pydantic import BaseModel
from typing import Optional, List, Dict
from services.ai_reliability import ai_reliability

router = APIRouter(prefix="/api/reliability", tags=["ai-reliability"])

# ==================== MODELS ====================

class FeatureRegister(BaseModel):
    project_id: str
    feature_name: str
    description: str = ""
    category: str = "general"
    verification_method: str = None
    verification_endpoint: str = None
    verification_command: str = None

class FeaturesBulkRegister(BaseModel):
    project_id: str
    features: List[Dict]

class FeatureStatusUpdate(BaseModel):
    status: str  # planned, in_progress, implemented, verified, failed
    implementation_file: str = None
    notes: str = None

class ClaimVerify(BaseModel):
    project_id: str
    claimed_rate: str
    claimed_features: int = None
    claim_message: str = ""

class CheckpointCreate(BaseModel):
    project_id: str
    checkpoint_type: str  # requirements, milestone, completion
    requirements: List[str] = None
    features: List[Dict] = None
    decisions: List[Dict] = None
    promised_rate: str = None

# ==================== ENDPOINTS ====================

@router.get("/health")
async def reliability_health():
    """Health check for AI Reliability System"""
    return {"status": "healthy", "service": "AI Reliability System"}

# ---------- FEATURE REGISTRY ----------

@router.post("/features/register")
async def register_feature(request: FeatureRegister):
    """Register a single planned feature"""
    result = ai_reliability.register_feature(
        project_id=request.project_id,
        feature_name=request.feature_name,
        description=request.description,
        category=request.category,
        verification_method=request.verification_method,
        verification_endpoint=request.verification_endpoint,
        verification_command=request.verification_command
    )
    return result

@router.post("/features/register-bulk")
async def register_features_bulk(request: FeaturesBulkRegister):
    """Register multiple features at once"""
    result = ai_reliability.register_features_bulk(
        project_id=request.project_id,
        features=request.features
    )
    return result

@router.get("/features/{project_id}")
async def get_features(project_id: str, status: str = None):
    """Get all features for a project"""
    features = ai_reliability.get_features(project_id, status)
    summary = ai_reliability.get_feature_summary(project_id)
    return {"features": features, "summary": summary}

@router.get("/features/{project_id}/summary")
async def get_feature_summary(project_id: str):
    """Get feature status summary"""
    return ai_reliability.get_feature_summary(project_id)

@router.put("/features/{project_id}/{feature_name}/status")
async def update_feature_status(project_id: str, feature_name: str, request: FeatureStatusUpdate):
    """Update feature implementation status"""
    result = ai_reliability.update_feature_status(
        project_id=project_id,
        feature_name=feature_name,
        status=request.status,
        implementation_file=request.implementation_file,
        notes=request.notes
    )
    return result

# ---------- VERIFICATION ----------

@router.post("/verify/{project_id}/{feature_name}")
async def verify_feature(project_id: str, feature_name: str):
    """Verify a single feature is actually working"""
    return ai_reliability.verify_feature(project_id, feature_name)

@router.post("/verify/{project_id}")
async def verify_all_features(project_id: str):
    """Verify ALL features for a project"""
    return ai_reliability.verify_all_features(project_id)

# ---------- CLAIM VERIFICATION ----------

@router.post("/verify-claim")
async def verify_claim(request: ClaimVerify):
    """
    Verify an AI completion claim before showing to user
    
    CRITICAL: This should be called BEFORE AI claims "done" or "complete"
    """
    return ai_reliability.verify_claim(
        project_id=request.project_id,
        claimed_rate=request.claimed_rate,
        claimed_features=request.claimed_features,
        claim_message=request.claim_message
    )

@router.get("/claims/{project_id}")
async def get_claims_history(project_id: str):
    """Get history of completion claims for a project"""
    conn = ai_reliability.get_conn()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT * FROM completion_claims 
        WHERE project_id = ? 
        ORDER BY claimed_at DESC
    """, (project_id,))
    claims = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return {"claims": claims}

# ---------- CHECKPOINTS ----------

@router.post("/checkpoint")
async def create_checkpoint(request: CheckpointCreate):
    """Create a full state checkpoint"""
    return ai_reliability.create_checkpoint(
        project_id=request.project_id,
        checkpoint_type=request.checkpoint_type,
        requirements=request.requirements,
        features=request.features,
        decisions=request.decisions,
        promised_rate=request.promised_rate
    )

@router.get("/checkpoint/{project_id}")
async def get_checkpoint(project_id: str, checkpoint_type: str = None):
    """Get latest checkpoint for a project"""
    checkpoint = ai_reliability.load_checkpoint(project_id, checkpoint_type)
    if checkpoint:
        return {"found": True, "checkpoint": checkpoint}
    return {"found": False}

@router.get("/session-context/{project_id}")
async def get_session_context(project_id: str):
    """
    Get context string to inject at session start
    
    AI should read this at the beginning of every conversation
    """
    context = ai_reliability.get_session_context(project_id)
    return {"project_id": project_id, "context": context}

# ---------- DASHBOARD ----------

@router.get("/dashboard/{project_id}")
async def reliability_dashboard(project_id: str):
    """Get full reliability dashboard for a project"""
    summary = ai_reliability.get_feature_summary(project_id)
    features = ai_reliability.get_features(project_id)
    checkpoint = ai_reliability.load_checkpoint(project_id)
    
    # Group features by status
    by_status = {}
    for f in features:
        status = f["status"]
        if status not in by_status:
            by_status[status] = []
        by_status[status].append(f["feature_name"])
    
    return {
        "project_id": project_id,
        "summary": summary,
        "completion_rate": f"{round((summary['verified'] / max(1, summary['total'])) * 100, 1)}%",
        "features_by_status": by_status,
        "has_checkpoint": checkpoint is not None,
        "last_checkpoint": checkpoint.get("checkpoint_at") if checkpoint else None
    }


print("✅ AI Reliability API endpoints loaded")
