"""
Guardian API - Code inspection and validation
"""

from fastapi import APIRouter, Request
router = APIRouter()


# ============ CODE INSPECTION ============

from services.code_inspector import code_inspector

@router.get("/api/guardian/pre-write-check")
async def pre_write_check(file_path: str, file_type: str):
    """Get reminders before writing code"""
    reminders = code_inspector.get_pre_write_reminders(file_path, file_type)
    return reminders

@router.post("/api/guardian/inspect-code")
async def inspect_code(request: Request):
    """Inspect code for issues"""
    data = await request.json()
    code = data.get('code', '')
    file_type = data.get('file_type', 'js')
    
    result = code_inspector.inspect_code(code, file_type)
    return result

@router.post("/api/guardian/check-document")
async def check_document_allowed(request: Request):
    """Check if creating a document is allowed"""
    data = await request.json()
    file_path = data.get('file_path', '')
    existing_files = data.get('existing_files', [])
    
    allowed, reason = code_inspector.is_document_allowed(file_path, existing_files)
    return {"allowed": allowed, "reason": reason}

@router.get("/api/guardian/file-map")
async def get_file_map(user_id: int, project_id: int = None):
    """Get optimized file map for token efficiency"""
    file_map = code_inspector.get_file_map(user_id, project_id)
    return file_map

@router.get("/api/guardian/edit-suggestion")
async def get_edit_suggestion(file_path: str, task: str):
    """Get suggestion for where to edit"""
    suggestion = code_inspector.get_edit_suggestion(file_path, task)
    return suggestion
