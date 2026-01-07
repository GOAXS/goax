from fastapi import APIRouter, Request
import sys
sys.path.append("/home/appdev/claudebuild/backend")
from middleware.auth import get_current_user, HTTPException
from pydantic import BaseModel
from typing import Optional, List
import sqlite3

router = APIRouter()

DB_PATH = "/home/appdev/claudebuild/backend/database.db"

def get_db():
    return sqlite3.connect(DB_PATH)

# Pydantic models
class CardCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    type: str = "feature"
    assignees: str = "User"

class CardUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    progress: Optional[int] = None
    assignees: Optional[str] = None
    column_order: Optional[int] = None

class CommentCreate(BaseModel):
    comment: str

@router.get("/api/planning/cards")
async def get_all_cards(request: Request):
    """Get all planning cards for user"""
    # Get authenticated user
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
    except:
        return {"cards": []}
    
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT id, title, description, status, type, progress, assignees, column_order, created_at, updated_at
        FROM planning_cards
        WHERE user_id = ?
        ORDER BY column_order, created_at
    """, (user_id,))
    
    cards = []
    for row in cursor.fetchall():
        cards.append({
            'id': row[0],
            'title': row[1],
            'description': row[2],
            'status': row[3],
            'type': row[4],
            'progress': row[5],
            'assignees': row[6],
            'column_order': row[7],
            'created_at': row[8],
            'updated_at': row[9]
        })
    
    conn.close()
    return {"status": "success", "cards": cards}

@router.get("/api/planning/cards/{card_id}")
async def get_card_details(card_id: int):
    """Get full card details including messages, decisions, comments"""
    conn = get_db()
    cursor = conn.cursor()
    
    # Get card
    cursor.execute("""
        SELECT id, title, description, status, type, progress, assignees, created_at, updated_at
        FROM planning_cards WHERE id = ?
    """, (card_id,))
    
    card_row = cursor.fetchone()
    if not card_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Card not found")
    
    card = {
        'id': card_row[0],
        'title': card_row[1],
        'description': card_row[2],
        'status': card_row[3],
        'type': card_row[4],
        'progress': card_row[5],
        'assignees': card_row[6],
        'created_at': card_row[7],
        'updated_at': card_row[8]
    }
    
    # Get messages
    cursor.execute("""
        SELECT role, content, timestamp
        FROM card_messages WHERE card_id = ?
        ORDER BY timestamp
    """, (card_id,))
    card['messages'] = [{'role': r[0], 'content': r[1], 'timestamp': r[2]} for r in cursor.fetchall()]
    
    # Get decisions
    cursor.execute("""
        SELECT question, decision_text, timestamp
        FROM card_decisions WHERE card_id = ?
        ORDER BY timestamp
    """, (card_id,))
    card['decisions'] = [{'question': r[0], 'decision': r[1], 'timestamp': r[2]} for r in cursor.fetchall()]
    
    # Get comments
    cursor.execute("""
        SELECT comment, timestamp
        FROM card_comments WHERE card_id = ?
        ORDER BY timestamp DESC
    """, (card_id,))
    card['comments'] = [{'comment': r[0], 'timestamp': r[1]} for r in cursor.fetchall()]
    
    conn.close()
    return {"status": "success", "card": card}

@router.post("/api/planning/cards")
async def create_card(card: CardCreate, user_id: int = 1):
    """Create new card"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        INSERT INTO planning_cards (user_id, title, description, type, assignees)
        VALUES (?, ?, ?, ?, ?)
    """, (user_id, card.title, card.description, card.type, card.assignees))
    
    card_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return {"status": "success", "card_id": card_id}

@router.patch("/api/planning/cards/{card_id}")
async def update_card(card_id: int, updates: CardUpdate):
    """Update card"""
    conn = get_db()
    cursor = conn.cursor()
    
    update_fields = []
    values = []
    
    if updates.title: 
        update_fields.append("title = ?")
        values.append(updates.title)
    if updates.description is not None:
        update_fields.append("description = ?")
        values.append(updates.description)
    if updates.status:
        update_fields.append("status = ?")
        values.append(updates.status)
    if updates.progress is not None:
        update_fields.append("progress = ?")
        values.append(updates.progress)
    if updates.assignees:
        update_fields.append("assignees = ?")
        values.append(updates.assignees)
    if updates.column_order is not None:
        update_fields.append("column_order = ?")
        values.append(updates.column_order)
    
    if update_fields:
        update_fields.append("updated_at = CURRENT_TIMESTAMP")
        values.append(card_id)
        
        query = f"UPDATE planning_cards SET {', '.join(update_fields)} WHERE id = ?"
        cursor.execute(query, values)
        conn.commit()
    
    conn.close()
    return {"status": "success"}

@router.delete("/api/planning/cards/{card_id}")
async def delete_card(card_id: int):
    """Delete card"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM planning_cards WHERE id = ?", (card_id,))
    conn.commit()
    conn.close()
    return {"status": "success"}


@router.get("/api/planning/relationships")
async def get_relationships(user_id: int = 1):
    """Get all card relationships"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT r.id, r.from_card_id, r.to_card_id, r.relationship_type,
               f.title as from_title, t.title as to_title
        FROM card_relationships r
        JOIN planning_cards f ON r.from_card_id = f.id
        JOIN planning_cards t ON r.to_card_id = t.id
        WHERE f.user_id = ?
    """, (user_id,))
    
    relationships = []
    for row in cursor.fetchall():
        relationships.append({
            'id': row[0],
            'from_card_id': row[1],
            'to_card_id': row[2],
            'type': row[3],
            'from_title': row[4],
            'to_title': row[5]
        })
    
    conn.close()
    return {"status": "success", "relationships": relationships}

@router.post("/api/planning/cards/{card_id}/comments")
async def add_comment(card_id: int, comment: CommentCreate, user_id: int = 1):
    """Add comment to card"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        INSERT INTO card_comments (card_id, user_id, comment)
        VALUES (?, ?, ?)
    """, (card_id, user_id, comment.comment))
    
    conn.commit()
    conn.close()
    return {"status": "success"}
