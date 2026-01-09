"""
GOAX Sandbox API - Original Keeper
==================================
API routes for managing original imports
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from services.sandbox_service import sandbox_service
from routes.auth import get_current_user

router = APIRouter(prefix="/api/sandbox", tags=["sandbox"])


class StoreOriginalRequest(BaseModel):
    project_id: int
    project_name: str
    source_path: str
    source_type: Optional[str] = None
    source_url: Optional[str] = None


@router.get("/originals")
async def get_originals(user=Depends(get_current_user)):
    """Get all original imports for current user"""
    originals = sandbox_service.get_originals(user["id"])
    return {"originals": originals}


@router.post("/originals")
async def store_original(request: StoreOriginalRequest, user=Depends(get_current_user)):
    """Store a new original import"""
    result = sandbox_service.store_original(
        user_id=user["id"],
        project_id=request.project_id,
        project_name=request.project_name,
        source_path=request.source_path,
        source_type=request.source_type,
        source_url=request.source_url
    )
    return result


@router.post("/originals/{original_id}/restore")
async def restore_original(original_id: int, user=Depends(get_current_user)):
    """Restore project from original import (LAST RESORT)"""
    result = sandbox_service.restore_original(user["id"], original_id)
    return result


@router.get("/originals/{original_id}/file")
async def get_original_file(original_id: int, path: str, user=Depends(get_current_user)):
    """Get content of a file from original (read-only view)"""
    result = sandbox_service.get_original_file_content(user["id"], original_id, path)
    return result
