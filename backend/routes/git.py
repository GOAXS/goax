"""
Git Integration Routes
"""
from fastapi import APIRouter, HTTPException
import subprocess
import os

router = APIRouter(prefix="/api/git", tags=["git"])

REPO_PATH = "/home/appdev/claudebuild"

def run_git(args, cwd=REPO_PATH):
    """Run git command and return output"""
    try:
        result = subprocess.run(
            ["git"] + args,
            cwd=cwd,
            capture_output=True,
            text=True,
            timeout=30
        )
        return result.stdout, result.stderr, result.returncode
    except Exception as e:
        return "", str(e), 1

@router.get("/repo-status")
async def git_status():
    """Get git status"""
    stdout, stderr, code = run_git(["status", "--porcelain"])
    branch_out, _, _ = run_git(["branch", "--show-current"])
    
    changed_files = []
    for line in stdout.strip().split('\n'):
        if line.strip():
            status = line[:2].strip()
            path = line[3:]
            changed_files.append({"status": status, "path": path})
    
    return {
        "branch": branch_out.strip(),
        "changed_files": changed_files,
        "clean": len(changed_files) == 0
    }

@router.get("/branches")
async def git_branches():
    """List branches"""
    stdout, stderr, code = run_git(["branch", "-a"])
    branches = []
    for line in stdout.strip().split('\n'):
        if line.strip():
            current = line.startswith('*')
            name = line.replace('*', '').strip()
            branches.append({"name": name, "current": current})
    return {"branches": branches}

@router.get("/log")
async def git_log():
    """Get recent commits"""
    stdout, stderr, code = run_git([
        "log", "--oneline", "-20",
        "--format=%H||%s||%an||%ar"
    ])
    commits = []
    for line in stdout.strip().split('\n'):
        if line.strip() and '||' in line:
            parts = line.split('||')
            if len(parts) >= 4:
                commits.append({
                    "hash": parts[0],
                    "message": parts[1],
                    "author": parts[2],
                    "date": parts[3]
                })
    return {"commits": commits}

@router.post("/add-all")
async def git_add_all():
    """Stage all changes"""
    stdout, stderr, code = run_git(["add", "-A"])
    return {"success": code == 0, "message": stderr if code != 0 else "All changes staged"}

@router.post("/commit")
async def git_commit(data: dict):
    """Commit staged changes"""
    message = data.get("message", "Update")
    stdout, stderr, code = run_git(["commit", "-m", message])
    return {"success": code == 0, "message": stdout if code == 0 else stderr}

@router.post("/push")
async def git_push():
    """Push to remote"""
    stdout, stderr, code = run_git(["push"])
    return {"success": code == 0, "message": stdout if code == 0 else stderr}

@router.post("/pull")
async def git_pull():
    """Pull from remote"""
    stdout, stderr, code = run_git(["pull"])
    return {"success": code == 0, "message": stdout if code == 0 else stderr}

print("Git routes loaded")
