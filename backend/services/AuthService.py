import jwt
import bcrypt
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
import os
from functools import wraps
from flask import request, jsonify, current_app
import requests

class AuthService:
    def __init__(self):
        self.secret_key = os.getenv('JWT_SECRET_KEY', 'your-secret-key')
        self.algorithm = 'HS256'
        self.token_expiry_hours = 24
        
    def hash_password(self, password: str) -> str:
        """Hash a password using bcrypt"""
        salt = bcrypt.gensalt()
        hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
        return hashed.decode('utf-8')
    
    def verify_password(self, password: str, hashed: str) -> bool:
        """Verify a password against its hash"""
        return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))
    
    def generate_token(self, user_data: Dict[str, Any]) -> str:
        """Generate a JWT token for a user"""
        payload = {
            'user_id': user_data.get('id'),
            'email': user_data.get('email'),
            'exp': datetime.utcnow() + timedelta(hours=self.token_expiry_hours),
            'iat': datetime.utcnow()
        }
        
        return jwt.encode(payload, self.secret_key, algorithm=self.algorithm)
    
    def verify_token(self, token: str) -> Optional[Dict[str, Any]]:
        """Verify and decode a JWT token"""
        try:
            payload = jwt.decode(token, self.secret_key, algorithms=[self.algorithm])
            return payload
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None
    
    def get_token_from_header(self) -> Optional[str]:
        """Extract token from Authorization header"""
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            return auth_header[7:]  # Remove 'Bearer ' prefix
        return None
    
    def verify_google_token(self, google_token: str) -> Optional[Dict[str, Any]]:
        """Verify Google OAuth2 token"""
        try:
            # Google's token verification endpoint
            response = requests.get(
                f'https://oauth2.googleapis.com/tokeninfo?id_token={google_token}'
            )
            
            if response.status_code == 200:
                user_info = response.json()
                return {
                    'email': user_info.get('email'),
                    'name': user_info.get('name'),
                    'picture': user_info.get('picture'),
                    'google_id': user_info.get('sub')
                }
            return None
        except Exception as e:
            print(f"Google token verification error: {e}")
            return None
    
    def require_auth(self, f):
        """Decorator to require authentication for routes"""
        @wraps(f)
        def decorated_function(*args, **kwargs):
            token = self.get_token_from_header()
            if not token:
                return jsonify({'error': 'Token is missing'}), 401
            
            payload = self.verify_token(token)
            if not payload:
                return jsonify({'error': 'Token is invalid or expired'}), 401
            
            # Make user info available to the route
            request.current_user = payload
            return f(*args, **kwargs)
        
        return decorated_function
    
    def require_role(self, required_role: str):
        """Decorator to require specific role for routes"""
        def decorator(f):
            @wraps(f)
            def decorated_function(*args, **kwargs):
                token = self.get_token_from_header()
                if not token:
                    return jsonify({'error': 'Token is missing'}), 401
                
                payload = self.verify_token(token)
                if not payload:
                    return jsonify({'error': 'Token is invalid or expired'}), 401
                
                user_role = payload.get('role')
                if user_role != required_role:
                    return jsonify({'error': 'Insufficient permissions'}), 403
                
                request.current_user = payload
                return f(*args, **kwargs)
            
            return decorated_function
        return decorator
    
    def refresh_token(self, token: str) -> Optional[str]:
        """Refresh an existing token if it's still valid"""
        payload = self.verify_token(token)
        if payload:
            # Remove exp and iat from old payload
            payload.pop('exp', None)
            payload.pop('iat', None)
            
            # Generate new token with fresh expiry
            return self.generate_token(payload)
        return None

# Global auth service instance
auth_service = AuthService()