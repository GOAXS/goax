from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Dict, List, Optional
import sqlite3
import httpx
import json
import hashlib
import uuid
import time
import os
import re

router = APIRouter(prefix="/api/smart-test", tags=["Smart Testing"])

DATABASE = "/home/appdev/claudebuild/backend/database.db"
TESTING_CENTER_URL = "http://localhost:8001"
WORKSPACE_BASE = "/home/appdev/workspaces"

def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def hash_error(error: str) -> str:
    normalized = re.sub(r'line \d+', 'line N', error)
    normalized = re.sub(r'/[^\s]+/', '/', normalized)
    return hashlib.md5(normalized.encode()).hexdigest()[:16]

def categorize_error(error: str) -> str:
    error_lower = error.lower()
    if 'syntax' in error_lower or 'unexpected token' in error_lower:
        return 'JS_SYNTAX'
    elif 'security' in error_lower or 'api key' in error_lower or 'exposed' in error_lower:
        return 'SECURITY'
    elif 'missing file' in error_lower or 'not found' in error_lower:
        return 'MISSING_FILE'
    elif 'css' in error_lower or 'brace' in error_lower:
        return 'CSS_SYNTAX'
    elif 'json' in error_lower:
        return 'JSON_INVALID'
    elif 'health check' in error_lower or 'container' in error_lower:
        return 'RUNTIME'
    elif 'blank' in error_lower or 'empty' in error_lower:
        return 'BLANK_PAGE'
    elif 'js error' in error_lower or 'runtime error' in error_lower:
        return 'JS_RUNTIME'
    elif 'responsive' in error_lower or 'mobile' in error_lower:
        return 'RESPONSIVE'
    elif 'performance' in error_lower or 'slow' in error_lower:
        return 'PERFORMANCE'
    else:
        return 'OTHER'

class TestRequest(BaseModel):
    user_id: int
    project_id: Optional[int] = None
    project_name: Optional[str] = None
    files: Dict[str, str]
    project_type: str = "static-html"
    test_level: str = "full"
    session_id: Optional[str] = None

class DeployRequest(BaseModel):
    user_id: int
    project_id: Optional[int] = None
    project_name: Optional[str] = None
    files: Dict[str, str]
    project_type: str = "static-html"
    max_retries: int = 3

class FixAttempt(BaseModel):
    session_id: str
    attempt_id: int
    error_message: str
    original_code: str
    fixed_code: str
    fix_strategy: str

@router.post("/run")
async def run_smart_test(request: TestRequest):
    """Run test and log everything for learning"""
    conn = get_db()
    cursor = conn.cursor()
    
    session_id = request.session_id or str(uuid.uuid4())[:12]
    
    project_name = request.project_name
    if not project_name:
        if 'index.html' in request.files:
            title_match = re.search(r'<title>([^<]+)</title>', request.files['index.html'], re.I)
            if title_match:
                project_name = title_match.group(1)
        if not project_name:
            project_name = list(request.files.keys())[0].split('.')[0] if request.files else 'Unnamed'
    
    cursor.execute("SELECT COUNT(*) FROM test_attempts WHERE session_id = ?", (session_id,))
    attempt_number = cursor.fetchone()[0] + 1
    
    cursor.execute("""
        INSERT INTO test_sessions (session_id, user_id, project_id, project_name, total_attempts)
        VALUES (?, ?, ?, ?, 1)
        ON CONFLICT(session_id) DO UPDATE SET
            total_attempts = total_attempts + 1,
            project_name = COALESCE(excluded.project_name, project_name)
    """, (session_id, request.user_id, request.project_id, project_name))
    
    start_time = time.time()
    try:
        async with httpx.AsyncClient(timeout=180) as client:
            response = await client.post(
                f"{TESTING_CENTER_URL}/api/test/run",
                json={
                    "user_id": request.user_id,
                    "files": request.files,
                    "project_type": request.project_type,
                    "test_level": request.test_level
                }
            )
            result = response.json()
    except Exception as e:
        result = {
            "success": False,
            "errors": [f"Testing Center error: {str(e)}"],
            "warnings": [],
            "duration_seconds": time.time() - start_time,
            "metrics": {}
        }
    
    duration = result.get("duration_seconds", time.time() - start_time)
    
    cursor.execute("""
        INSERT INTO test_attempts 
        (user_id, project_id, project_name, session_id, attempt_number, test_level, 
         success, duration_seconds, health_check_passed, 
         files_json, errors_json, warnings_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        request.user_id, request.project_id, project_name, session_id, attempt_number,
        request.test_level, result.get("success", False), duration,
        result.get("health_check_passed"),
        json.dumps(request.files), json.dumps(result.get("errors", [])),
        json.dumps(result.get("warnings", []))
    ))
    
    attempt_id = cursor.lastrowid
    
    for error in result.get("errors", []):
        error_hash = hash_error(error)
        error_type = categorize_error(error)
        cursor.execute("""
            INSERT INTO error_patterns (error_type, error_message, error_hash, occurrence_count)
            VALUES (?, ?, ?, 1)
            ON CONFLICT(error_hash) DO UPDATE SET
                occurrence_count = occurrence_count + 1,
                last_seen = CURRENT_TIMESTAMP
        """, (error_type, error, error_hash))
    
    if result.get("success"):
        cursor.execute("""
            UPDATE test_sessions SET
                successful_attempt = ?, final_success = TRUE,
                total_duration_seconds = (SELECT SUM(duration_seconds) FROM test_attempts WHERE session_id = ?),
                completed_at = CURRENT_TIMESTAMP
            WHERE session_id = ?
        """, (attempt_number, session_id, session_id))
    
    conn.commit()
    conn.close()
    
    return {
        "success": result.get("success", False),
        "session_id": session_id,
        "project_name": project_name,
        "attempt_number": attempt_number,
        "attempt_id": attempt_id,
        "duration_seconds": duration,
        "health_check_passed": result.get("health_check_passed"),
        "errors": result.get("errors", []),
        "warnings": result.get("warnings", []),
        "screenshots": result.get("screenshots", []),
        "metrics": result.get("metrics", {}),
        "error_patterns": [{"type": categorize_error(e), "message": e} for e in result.get("errors", [])]
    }

@router.post("/log-fix")
async def log_fix_attempt(fix: FixAttempt):
    """Log how Claude fixed an error"""
    conn = get_db()
    cursor = conn.cursor()
    
    error_hash = hash_error(fix.error_message)
    cursor.execute("SELECT id FROM error_patterns WHERE error_hash = ?", (error_hash,))
    pattern = cursor.fetchone()
    pattern_id = pattern[0] if pattern else None
    
    cursor.execute("""
        INSERT INTO fix_history 
        (test_attempt_id, error_pattern_id, error_message, original_code, fixed_code, fix_strategy)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (fix.attempt_id, pattern_id, fix.error_message, fix.original_code, fix.fixed_code, fix.fix_strategy))
    
    conn.commit()
    conn.close()
    return {"logged": True, "pattern_id": pattern_id}

@router.post("/mark-fix-success/{session_id}")
async def mark_fix_success(session_id: str):
    """Mark all fixes in a session as successful"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        UPDATE fix_history SET fix_successful = TRUE
        WHERE test_attempt_id IN (SELECT id FROM test_attempts WHERE session_id = ?)
    """, (session_id,))
    
    # Update error pattern success counts
    cursor.execute("""
        UPDATE error_patterns SET fix_success_count = fix_success_count + 1
        WHERE id IN (
            SELECT DISTINCT error_pattern_id FROM fix_history 
            WHERE fix_successful = TRUE AND error_pattern_id IS NOT NULL
        )
    """)
    
    conn.commit()
    conn.close()
    return {"marked": True}

@router.get("/known-fixes")
async def get_known_fixes(error_type: Optional[str] = None):
    """Get known error patterns and successful fixes for Claude to learn from"""
    conn = get_db()
    cursor = conn.cursor()
    
    query = """
        SELECT ep.error_type, ep.error_message, ep.occurrence_count, ep.fix_success_count,
               fh.fix_strategy, fh.original_code, fh.fixed_code
        FROM error_patterns ep
        LEFT JOIN fix_history fh ON fh.error_pattern_id = ep.id AND fh.fix_successful = TRUE
        WHERE ep.fix_success_count > 0
    """
    params = []
    if error_type:
        query += " AND ep.error_type = ?"
        params.append(error_type)
    query += " ORDER BY ep.fix_success_count DESC LIMIT 20"
    
    cursor.execute(query, params)
    fixes = []
    for row in cursor.fetchall():
        fixes.append({
            "error_type": row[0],
            "error_message": row[1],
            "occurrences": row[2],
            "successful_fixes": row[3],
            "fix_strategy": row[4],
            "example": {"before": row[5], "after": row[6]} if row[5] else None
        })
    
    conn.close()
    return {"fixes": fixes}

@router.get("/session/{session_id}")
async def get_session_details(session_id: str):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM test_sessions WHERE session_id = ?", (session_id,))
    session = cursor.fetchone()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    cursor.execute("SELECT * FROM test_attempts WHERE session_id = ? ORDER BY attempt_number", (session_id,))
    attempts = [{
        "attempt_number": row["attempt_number"],
        "success": row["success"],
        "duration_seconds": row["duration_seconds"],
        "errors": json.loads(row["errors_json"] or "[]"),
        "warnings": json.loads(row["warnings_json"] or "[]"),
        "created_at": row["created_at"]
    } for row in cursor.fetchall()]
    
    cursor.execute("""
        SELECT fh.* FROM fix_history fh
        JOIN test_attempts ta ON fh.test_attempt_id = ta.id
        WHERE ta.session_id = ? ORDER BY fh.created_at
    """, (session_id,))
    fixes = [{"error_message": row["error_message"], "fix_strategy": row["fix_strategy"], "fix_successful": row["fix_successful"]} for row in cursor.fetchall()]
    
    conn.close()
    
    return {
        "session_id": session_id,
        "user_id": session["user_id"],
        "project_name": session["project_name"],
        "total_attempts": session["total_attempts"],
        "successful_attempt": session["successful_attempt"],
        "total_duration_seconds": session["total_duration_seconds"],
        "final_success": session["final_success"],
        "started_at": session["started_at"],
        "completed_at": session["completed_at"],
        "attempts": attempts,
        "fixes": fixes
    }

@router.get("/stats")
async def get_testing_stats():
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) FROM test_sessions")
    total_sessions = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM test_sessions WHERE final_success = TRUE")
    successful_sessions = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM test_attempts")
    total_attempts = cursor.fetchone()[0]
    
    cursor.execute("SELECT AVG(total_attempts) FROM test_sessions WHERE final_success = TRUE")
    avg_attempts = cursor.fetchone()[0] or 0
    
    cursor.execute("SELECT AVG(total_duration_seconds) FROM test_sessions WHERE final_success = TRUE")
    avg_duration = cursor.fetchone()[0] or 0
    
    cursor.execute("""
        SELECT error_type, SUM(occurrence_count) as count
        FROM error_patterns GROUP BY error_type ORDER BY count DESC LIMIT 10
    """)
    top_errors = [{"type": row[0], "count": row[1]} for row in cursor.fetchall()]
    
    cursor.execute("""
        SELECT session_id, user_id, project_name, total_attempts, final_success, 
               total_duration_seconds, started_at
        FROM test_sessions ORDER BY started_at DESC LIMIT 20
    """)
    recent = [{
        "session_id": row[0], "user_id": row[1], "project_name": row[2] or "Unknown",
        "attempts": row[3], "success": row[4], "duration": row[5], "started_at": row[6]
    } for row in cursor.fetchall()]
    
    conn.close()
    
    return {
        "total_sessions": total_sessions,
        "successful_sessions": successful_sessions,
        "success_rate": successful_sessions / max(total_sessions, 1),
        "total_attempts": total_attempts,
        "avg_attempts_to_success": round(avg_attempts, 2),
        "avg_duration_seconds": round(avg_duration, 2),
        "top_error_types": top_errors,
        "recent_sessions": recent
    }

@router.post("/deploy-with-learning")
async def deploy_with_learning(request: DeployRequest):
    """
    MAIN ENDPOINT FOR CLAUDE TO USE
    - Runs tests
    - If fails, returns errors with known fixes
    - Claude should fix and call again with same session_id
    - Deploys on success
    """
    session_id = str(uuid.uuid4())[:12]
    
    # Get known fixes to help Claude
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT ep.error_type, ep.error_message, fh.fix_strategy
        FROM error_patterns ep
        LEFT JOIN fix_history fh ON fh.error_pattern_id = ep.id AND fh.fix_successful = TRUE
        WHERE ep.fix_success_count > 0
        ORDER BY ep.fix_success_count DESC LIMIT 10
    """)
    known_fixes = [{"type": row[0], "error": row[1][:100], "strategy": row[2]} for row in cursor.fetchall()]
    conn.close()
    
    # Run test
    result = await run_smart_test(TestRequest(
        user_id=request.user_id,
        project_id=request.project_id,
        project_name=request.project_name,
        files=request.files,
        project_type=request.project_type,
        session_id=session_id
    ))
    
    if result["success"]:
        # Deploy
        user_dir = os.path.join(WORKSPACE_BASE, f"user_{request.user_id}")
        os.makedirs(user_dir, exist_ok=True)
        
        for filename, content in request.files.items():
            filepath = os.path.join(user_dir, filename)
            if os.path.dirname(filepath):
                os.makedirs(os.path.dirname(filepath), exist_ok=True)
            with open(filepath, 'w') as f:
                f.write(content)
        
        # Mark fixes as successful
        await mark_fix_success(session_id)
        
        return {
            "success": True,
            "deployed": True,
            "session_id": session_id,
            "project_name": result.get("project_name"),
            "attempts": result["attempt_number"],
            "duration_seconds": result["duration_seconds"],
            "metrics": result.get("metrics", {}),
            "message": f"✅ All tests passed! Deployed successfully in {result['duration_seconds']:.1f}s"
        }
    
    # Failed - return errors with context for Claude to fix
    return {
        "success": False,
        "deployed": False,
        "session_id": session_id,
        "project_name": result.get("project_name"),
        "attempt_number": result["attempt_number"],
        "attempt_id": result.get("attempt_id"),
        "errors": result["errors"],
        "warnings": result["warnings"],
        "error_patterns": result["error_patterns"],
        "known_fixes": known_fixes,
        "metrics": result.get("metrics", {}),
        "retry_instruction": f"""
❌ Test failed with {len(result['errors'])} error(s).

ERRORS:
{chr(10).join('• ' + e for e in result['errors'])}

TO RETRY:
1. Fix the errors in your code
2. Call /api/smart-test/retry with:
   - session_id: "{session_id}"
   - files: (your fixed files)
   - fix_details: (describe what you fixed)
""",
        "message": f"❌ Test failed. {len(result['errors'])} error(s). Fix and retry."
    }

@router.post("/retry")
async def retry_with_fix(
    session_id: str,
    user_id: int,
    files: Dict[str, str],
    fix_details: Optional[str] = None,
    project_type: str = "static-html"
):
    """
    CLAUDE CALLS THIS AFTER FIXING ERRORS
    - Logs the fix attempt
    - Runs tests again
    - Returns result
    """
    conn = get_db()
    cursor = conn.cursor()
    
    # Get previous attempt info
    cursor.execute("""
        SELECT ta.id, ta.errors_json, ta.files_json, ts.project_name
        FROM test_attempts ta
        JOIN test_sessions ts ON ta.session_id = ts.session_id
        WHERE ta.session_id = ?
        ORDER BY ta.attempt_number DESC LIMIT 1
    """, (session_id,))
    prev = cursor.fetchone()
    
    if not prev:
        conn.close()
        raise HTTPException(status_code=404, detail="Session not found")
    
    prev_errors = json.loads(prev[1] or "[]")
    prev_files = json.loads(prev[2] or "{}")
    project_name = prev[3]
    
    # Log fix attempts for each error
    for error in prev_errors:
        # Find which file was likely fixed
        for filename in files:
            if filename in prev_files:
                cursor.execute("""
                    INSERT INTO fix_history (test_attempt_id, error_message, original_code, fixed_code, fix_strategy)
                    VALUES (?, ?, ?, ?, ?)
                """, (prev[0], error, prev_files[filename][:1000], files[filename][:1000], fix_details or "Auto-fix"))
    
    conn.commit()
    conn.close()
    
    # Run test again
    result = await run_smart_test(TestRequest(
        user_id=user_id,
        files=files,
        project_type=project_type,
        session_id=session_id,
        project_name=project_name
    ))
    
    if result["success"]:
        # Deploy
        user_dir = os.path.join(WORKSPACE_BASE, f"user_{user_id}")
        os.makedirs(user_dir, exist_ok=True)
        
        for filename, content in files.items():
            filepath = os.path.join(user_dir, filename)
            if os.path.dirname(filepath):
                os.makedirs(os.path.dirname(filepath), exist_ok=True)
            with open(filepath, 'w') as f:
                f.write(content)
        
        await mark_fix_success(session_id)
        
        return {
            "success": True,
            "deployed": True,
            "session_id": session_id,
            "attempts": result["attempt_number"],
            "message": f"✅ Fix worked! Deployed after {result['attempt_number']} attempt(s)"
        }
    
    return {
        "success": False,
        "deployed": False,
        "session_id": session_id,
        "attempt_number": result["attempt_number"],
        "errors": result["errors"],
        "message": f"❌ Still failing. {len(result['errors'])} error(s) remaining."
    }
