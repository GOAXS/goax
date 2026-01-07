from middleware.decorators import require_user
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sqlite3
from datetime import datetime
import sys
sys.path.append('/home/appdev/claudebuild/backend/services')
from goax_assistant import GOAXAssistant
import os
from anthropic import Anthropic

router = APIRouter(prefix="/api/smart-chat", tags=["smart-chat"])

class ChatMessage(BaseModel):
    role: str
    content: str
    planning_card_id: int = None

class ChatRequest(BaseModel):
    message: str
    planning_card_id: int = None

# Initialize
goax = GOAXAssistant()
client = Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))

@require_user
@router.post("/send")
async def send_message(request: ChatRequest):
    """Send message with smart context retrieval"""
    
    # 1. Save user message
    user_msg_id = save_message("user", request.message, request.planning_card_id)
    
    # 2. Detect if query is about history
    query_type = goax.detect_query_type(request.message)
    
    # 3. Build context based on query type
    if query_type:
        # History query - search archives
        print(f"🔍 Detected query type: {query_type}")
        search_results = goax.search_all_levels(request.message, query_type)
        context = goax.build_context_for_claude(request.message, search_results)
    else:
        # Normal query - just recent messages
        recent_messages = goax.get_last_n_messages(10)
        context = format_recent_messages(recent_messages) + f"\n\nUser: {request.message}"
    
    # 4. Send to Claude with smart context
    try:
        response = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=2000,
            messages=[{
                "role": "user",
                "content": context
            }]
        )
        
        assistant_reply = response.content[0].text
        
        # 5. Save assistant response
        save_message("assistant", assistant_reply, request.planning_card_id)
        
        return {
            "success": True,
            "reply": assistant_reply,
            "query_type": query_type,
            "context_used": "archived" if query_type else "recent"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@require_user
@router.get("/messages")
async def get_messages(limit: int = 50):
    """Get recent chat messages (live chat only)"""
    conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT id, timestamp, role, content, tags, planning_card_id
        FROM chat_messages
        WHERE user_id = user_id AND archived = 0
        ORDER BY timestamp DESC
        LIMIT ?
    """, (limit,))
    
    messages = [dict(row) for row in cursor.fetchall()]
    conn.close()
    
    return {"messages": list(reversed(messages))}

@require_user
@router.post("/save")
async def save_chat_message(message: ChatMessage):
    """Manually save a message"""
    msg_id = save_message(message.role, message.content, message.planning_card_id)
    return {"success": True, "message_id": msg_id}

@require_user
@router.get("/search")
async def search_history(query: str):
    """Search across all archive levels"""
    query_type = goax.detect_query_type(query) or "summary"
    results = goax.search_all_levels(query, query_type)
    
    return {
        "query": query,
        "query_type": query_type,
        "results": results
    }

@require_user
@router.get("/timeline")
async def get_timeline():
    """Get project timeline from all archive levels"""
    conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    timeline = []
    
    # Get weekly summaries
    cursor.execute("""
        SELECT week_start, week_end, summary, milestones
        FROM weekly_summaries
        ORDER BY week_start DESC
        LIMIT 4
    """)
    weekly = [dict(row) for row in cursor.fetchall()]
    
    # Get daily summaries
    cursor.execute("""
        SELECT date, summary, accomplishments
        FROM daily_summaries
        ORDER BY date DESC
        LIMIT 7
    """)
    daily = [dict(row) for row in cursor.fetchall()]
    
    # Get hourly summaries
    cursor.execute("""
        SELECT hour_start, hour_end, summary
        FROM hourly_summaries
        ORDER BY hour_start DESC
        LIMIT 24
    """)
    hourly = [dict(row) for row in cursor.fetchall()]
    
    conn.close()
    
    return {
        "weekly": weekly,
        "daily": daily,
        "hourly": hourly
    }

@require_user
@router.post("/continue-task/{card_id}")
async def continue_task(card_id: int):
    """Get context to continue a planning board task"""
    
    # Get card and related history
    card_context = goax.get_planning_card_context(card_id)
    
    if not card_context:
        raise HTTPException(status_code=404, detail="Card not found")
    
    # Build context for Claude
    card = card_context['card']
    messages = card_context['related_messages']
    
    context = f"""
You're continuing work on: {card['title']}
Status: {card['status']} ({card['progress']}% complete)
Description: {card['description']}

Recent work on this task:
"""
    for msg in messages[:10]:
        role = msg['role'].upper()
        context += f"\n[{msg['timestamp']}] {role}: {msg['content'][:200]}"
    
    return {
        "card": card,
        "context": context,
        "recent_messages": messages
    }

# Helper functions
def save_message(role: str, content: str, planning_card_id: int = None):
    """Save message to database"""
    conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
    cursor = conn.cursor()
    
    cursor.execute("""
        INSERT INTO chat_messages (role, content, planning_card_id)
        VALUES (?, ?, ?)
    """, (role, content, planning_card_id))
    
    msg_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return msg_id

def format_recent_messages(messages):
    """Format recent messages for context"""
    formatted = []
    for msg in messages:
        role = msg['role'].upper()
        content = msg['content']
        formatted.append(f"{role}: {content}")
    return "\n".join(formatted)

