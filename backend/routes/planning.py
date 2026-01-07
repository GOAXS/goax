from middleware.decorators import require_user
from fastapi import APIRouter, Request
import sys
sys.path.append("/home/appdev/claudebuild/backend")
from middleware.auth import get_current_user, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import json
import os
from datetime import datetime

router = APIRouter(prefix="/api/planning", tags=["planning"])

PLANNING_FILE = "/home/appdev/claudebuild/planning_data.json"

# Models
class ConversationMessage(BaseModel):
    timestamp: str
    role: str  # 'user' or 'assistant'
    message: str

class Card(BaseModel):
    id: int
    title: str
    icon: str
    type: str
    status: str
    progress: int
    x: int
    y: int
    description: str
    cost: int
    provider: Optional[str] = None
    conversations: List[ConversationMessage] = []

class UpdateCardRequest(BaseModel):
    card_id: int
    updates: dict  # Can update any field

class AddCardRequest(BaseModel):
    card: Card

class AddConversationRequest(BaseModel):
    card_id: int
    role: str
    message: str

# Helper functions
def load_planning_data():
    if not os.path.exists(PLANNING_FILE):
        return {"cards": [], "connections": []}
    with open(PLANNING_FILE, 'r') as f:
        return json.load(f)

def save_planning_data(data):
    with open(PLANNING_FILE, 'w') as f:
        json.dump(data, f, indent=2)

# Endpoints
@require_user
@router.get("/cards")
async def get_cards(request: Request):
    """Get all planning cards with conversation history - filtered by user"""
    # Get authenticated user
    try:
        user = await get_current_user(request)
        user_id = user["user_id"]
    except:
        return {"status": "error", "cards": [], "message": "Authentication required"}
    
    # Query database for user's cards
    conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT id, title, description, status, type, progress, 
               assignees, column_order, created_at, updated_at
        FROM planning_cards 
        WHERE user_id = ? 
        ORDER BY column_order, id
    """, (user_id,))
    
    cards = [dict(row) for row in cursor.fetchall()]
    conn.close()
    
    return {"status": "success", "cards": cards}

@require_user
@router.post("/add-card")
async def add_card(request: AddCardRequest):
    """Add a new planning card"""
    data = load_planning_data()
    cards = data.get("cards", [])
    
    # Add timestamp to conversations
    card_dict = request.card.dict()
    cards.append(card_dict)
    
    data["cards"] = cards
    save_planning_data(data)
    
    return {"status": "success", "card": card_dict}

@require_user
@router.post("/save-cards")
async def save_cards(request: dict):
    """Save all planning cards (replaces existing)"""
    data = load_planning_data()
    data["cards"] = request.get("cards", [])
    save_planning_data(data)
    return {"status": "success"}

@require_user
@router.post("/update-card")
async def update_card(request: UpdateCardRequest):
    """Update an existing card"""
    data = load_planning_data()
    cards = data.get("cards", [])
    
    # Find and update card
    for card in cards:
        if card["id"] == request.card_id:
            card.update(request.updates)
            save_planning_data(data)
            return {"status": "success", "card": card}
    
    raise HTTPException(status_code=404, detail="Card not found")

@require_user
@router.post("/add-conversation")
async def add_conversation(request: AddConversationRequest):
    """Add a conversation message to a card"""
    data = load_planning_data()
    cards = data.get("cards", [])
    
    # Find card and add conversation
    for card in cards:
        if card["id"] == request.card_id:
            if "conversations" not in card:
                card["conversations"] = []
            
            card["conversations"].append({
                "timestamp": datetime.now().isoformat(),
                "role": request.role,
                "message": request.message
            })
            
            save_planning_data(data)
            return {"status": "success", "card": card}
    
    raise HTTPException(status_code=404, detail="Card not found")

@require_user
@router.delete("/delete-card/{card_id}")
async def delete_card(card_id: int):
    """Delete a card"""
    data = load_planning_data()
    cards = data.get("cards", [])
    
    data["cards"] = [c for c in cards if c["id"] != card_id]
    save_planning_data(data)
    
    return {"status": "success"}

@require_user
@router.post("/analyze-project")
async def analyze_project():
    """Analyze uploaded files and generate planning cards"""
    try:
        from anthropic import Anthropic
        import os
        from pathlib import Path
        
        anthropic = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        
        # Scan /home/claude directory for project files
        project_dir = Path("/home/appdev/user-projects")
        files_content = {}
        
        # Collect file contents (limit to reasonable size)
        for file_path in project_dir.rglob("*"):
            if file_path.is_file() and file_path.stat().st_size < 100000:  # Skip files > 100KB
                # Skip common non-code files
                if file_path.suffix in ['.py', '.js', '.jsx', '.html', '.css', '.json', '.md', '.txt', '.yml', '.yaml']:
                    try:
                        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                            content = f.read()
                            relative_path = str(file_path.relative_to(project_dir))
                            files_content[relative_path] = content[:5000]  # First 5000 chars
                    except:
                        pass
        
        if not files_content:
            return {"status": "error", "message": "No code files found to analyze"}
        
        # Create analysis prompt
        files_summary = "\n\n".join([f"=== {path} ===\n{content}" for path, content in list(files_content.items())[:20]])
        
        prompt = f"""Analyze this codebase and create a project planning board.

Files found:
{files_summary}

Please provide:
1. Tech stack identification
2. Existing features (mark status as 'done' if fully implemented, 'in-progress' if incomplete)
3. Issues/bugs found (mark as 'blocked' or 'planned' to fix)
4. Suggested improvements (mark as 'planned')

Return a JSON array of planning cards in this format:
[
  {{
    "title": "Feature Name",
    "icon": "emoji",
    "type": "feature|infrastructure|comparison|service",
    "status": "planned|in-progress|done|blocked",
    "progress": 0-100,
    "description": "What this is",
    "priority": "high|medium|low"
  }}
]

Only return valid JSON, no other text."""

        # Call Claude for analysis
        response = anthropic.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=2000,
            messages=[{"role": "user", "content": prompt}]
        )
        
        # Extract JSON from response
        analysis_text = response.content[0].text
        
        # Try to parse JSON (handle potential markdown code blocks)
        import json
        import re
        
        # Remove markdown code blocks if present
        json_match = re.search(r'```(?:json)?\s*(\[.*?\])\s*```', analysis_text, re.DOTALL)
        if json_match:
            analysis_text = json_match.group(1)
        
        cards = json.loads(analysis_text)
        
        # Add generated cards to planning board
        data = load_planning_data()
        existing_cards = data.get("cards", [])
        
        # Generate unique IDs and add missing fields
        import time
        for card in cards:
            card["id"] = int(time.time() * 1000)
            card["x"] = 100 + (len(existing_cards) % 5) * 200
            card["y"] = 100 + (len(existing_cards) // 5) * 300
            card["cost"] = 0
            card["provider"] = None
            card["conversations"] = []
            existing_cards.append(card)
            time.sleep(0.001)  # Ensure unique IDs
        
        data["cards"] = existing_cards
        save_planning_data(data)
        
        return {
            "status": "success",
            "message": f"Generated {len(cards)} planning cards from codebase analysis",
            "cards": cards
        }
        
    except Exception as e:
        return {"status": "error", "message": str(e)}
