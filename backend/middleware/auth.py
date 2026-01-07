from fastapi import Request, HTTPException
import jwt
import os

SECRET_KEY = os.getenv("JWT_SECRET", "your-secret-key-change-in-production")

async def get_current_user(request: Request) -> dict:
    """
    Extract and verify user from JWT token in Authorization header
    Returns: {"user_id": 1, "email": "user@example.com"}
    Raises: HTTPException if invalid/missing token
    """
    auth_header = request.headers.get("Authorization")
    
    if not auth_header:
        raise HTTPException(status_code=401, detail="Missing authorization token")
    
    if not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization format")
    
    token = auth_header.replace("Bearer ", "")
    
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return {
            "user_id": payload.get("user_id"),
            "email": payload.get("email")
        }
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def get_user_workspace(user_id: int) -> str:
    """
    Get the workspace path for a user
    Creates the directory if it doesn't exist
    Initializes git repository automatically
    """
    import os
    import subprocess
    
    workspace = f"/home/appdev/workspaces/user_{user_id}"
    os.makedirs(workspace, exist_ok=True)
    
    # Initialize git if not already initialized
    git_dir = os.path.join(workspace, '.git')
    if not os.path.exists(git_dir):
        subprocess.run(['git', 'init'], cwd=workspace, capture_output=True)
        subprocess.run(['git', 'config', 'user.name', f'GOAX-User{user_id}'], cwd=workspace, capture_output=True)
        subprocess.run(['git', 'config', 'user.email', f'user{user_id}@goax.local'], cwd=workspace, capture_output=True)
    
    return workspace
