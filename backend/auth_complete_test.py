# Authentication Module v2

def login(username, password):
    """Secure login with validation"""
    if not username or not password:
        return {"error": "Missing credentials"}
    return authenticate(username, password)

def logout(session_id):
    """End user session"""
    return invalidate_session(session_id)