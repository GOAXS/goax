# Authentication Module

def login(username, password):
    """Secure login"""
    if not username or not password:
        return {"error": "Missing credentials"}
    return authenticate(username, password)

def logout(session_id):
    """End session"""
    return invalidate_session(session_id)