from middleware.decorators import require_user
from fastapi import APIRouter
from services.architecture_scanner import scanner
from services.architecture_analyzer import analyzer

router = APIRouter()

@require_user
@router.get("/api/architecture/scan")
async def scan_architecture():
    """Scan and return complete architecture"""
    result = scanner.scan_all()
    return {"status": "success", "architecture": result}

@require_user
@router.get("/api/architecture/frontend")
async def scan_frontend():
    """Scan frontend only"""
    result = scanner.scan_frontend()
    return {"status": "success", "frontend": result}

@require_user
@router.get("/api/architecture/backend")
async def scan_backend():
    """Scan backend only"""
    result = scanner.scan_backend()
    return {"status": "success", "backend": result}

@require_user
@router.get("/api/architecture/database")
async def scan_database():
    """Scan database only"""
    result = scanner.scan_database()
    return {"status": "success", "database": result}

@require_user
@router.get("/api/architecture/analysis")
async def analyze_architecture():
    """Analyze architecture and provide recommendations"""
    architecture = scanner.scan_all()
    analysis = analyzer.analyze(architecture)
    return {"status": "success", "analysis": analysis}
