from functools import wraps
from fastapi import Request, HTTPException
import sys
sys.path.append('/home/appdev/claudebuild/backend')
from middleware.auth import get_current_user, get_user_workspace

def require_user(func):
    """
    Universal decorator that injects user_id and user_workspace into endpoint
    """
    @wraps(func)
    async def wrapper(request: Request, *args, **kwargs):
        # Get authenticated user
        try:
            user = await get_current_user(request)
            user_id = user["user_id"]
            user_workspace = get_user_workspace(user_id)
        except Exception as e:
            raise HTTPException(status_code=401, detail=f"Authentication required: {str(e)}")
        
        # Inject user_id and user_workspace into kwargs
        kwargs['user_id'] = user_id
        kwargs['user_workspace'] = user_workspace
        
        # Call the original function WITH request as first arg
        return await func(request, *args, **kwargs)
    
    return wrapper
