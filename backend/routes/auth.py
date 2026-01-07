from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import bcrypt
import jwt
import sqlite3
from datetime import datetime, timedelta
import os

router = APIRouter()
SECRET_KEY = os.getenv("JWT_SECRET", "your-secret-key-change-in-production")

class SignupRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str
    rememberMe: bool = False

def get_db():
    db_path = "/home/appdev/claudebuild/backend/database.db"
    return sqlite3.connect(db_path)

def init_users_table():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            last_login TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()

@router.post("/api/auth/signup")
async def signup(request: SignupRequest):
    """Register new user"""
    init_users_table()
    
    password_hash = bcrypt.hashpw(request.password.encode('utf-8'), bcrypt.gensalt())
    
    conn = get_db()
    cursor = conn.cursor()
    
    try:
        cursor.execute("""
            INSERT INTO users (name, email, password_hash)
            VALUES (?, ?, ?)
        """, (request.name, request.email, password_hash))
        conn.commit()
        user_id = cursor.lastrowid
        
        token = jwt.encode({
            'user_id': user_id,
            'email': request.email,
            'exp': datetime.utcnow() + timedelta(days=30)
        }, SECRET_KEY, algorithm='HS256')
        
        conn.close()
        
        return {
            "status": "success",
            "message": "Account created successfully",
            "token": token,
            "user": {
                "id": user_id,
                "name": request.name,
                "email": request.email
            }
        }
    except sqlite3.IntegrityError:
        conn.close()
        raise HTTPException(status_code=400, detail="Email already registered")
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/api/auth/login")
async def login(request: LoginRequest):
    """Login user"""
    init_users_table()
    
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT id, name, email, password_hash FROM users WHERE email = ?", (request.email,))
    user = cursor.fetchone()
    
    if not user:
        conn.close()
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    user_id, name, email, password_hash = user
    
    if not bcrypt.checkpw(request.password.encode('utf-8'), password_hash.encode('utf-8') if isinstance(password_hash, str) else password_hash):
        conn.close()
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    cursor.execute("UPDATE users SET last_login = ? WHERE id = ?", (datetime.now(), user_id))
    conn.commit()
    conn.close()
    
    expiry = timedelta(days=30 if request.rememberMe else 1)
    token = jwt.encode({
        'user_id': user_id,
        'email': email,
        'exp': datetime.utcnow() + expiry
    }, SECRET_KEY, algorithm='HS256')
    
    return {
        "status": "success",
        "message": "Login successful",
        "token": token,
        "user": {
            "id": user_id,
            "name": name,
            "email": email
        }
    }
