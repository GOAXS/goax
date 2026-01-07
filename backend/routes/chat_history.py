from fastapi import APIRouter, Query, Request
import sqlite3
from typing import Optional

router = APIRouter(prefix="/api/chat-history", tags=["chat-history"])

@router.get("/messages")
async def get_chat_history(
    request: Request,
    limit: int = Query(50, description="Number of messages to return"),
    offset: int = Query(0, description="Offset for pagination"),
    user_id: int = Query(1, description="User ID")
):
    conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) FROM chat_messages WHERE user_id = ?", (user_id,))
    total = cursor.fetchone()[0]
    
    cursor.execute("""
        SELECT id, role, content, timestamp 
        FROM chat_messages WHERE user_id = ? 
        ORDER BY id DESC LIMIT ? OFFSET ?
    """, (user_id, limit, offset))
    
    messages = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return {"messages": messages, "total": total}

@router.get("/stats")
async def get_stats(user_id: int = 1):
    conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM chat_messages WHERE user_id = ?", (user_id,))
    total = cursor.fetchone()[0]
    conn.close()
    return {"total_messages": total}
