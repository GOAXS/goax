from fastapi import APIRouter, Request
from datetime import datetime
import sqlite3
from middleware.decorators import require_user

router = APIRouter()

def get_db():
    """Get database connection"""
    return sqlite3.connect('/home/appdev/claudebuild/backend/database.db')

def init_analytics_table():
    """Initialize analytics table with user_id"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS api_usage (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER DEFAULT 1,
            service TEXT,
            cost REAL,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    # Add user_id column if missing
    cursor.execute("PRAGMA table_info(api_usage)")
    columns = [col[1] for col in cursor.fetchall()]
    if 'user_id' not in columns:
        cursor.execute("ALTER TABLE api_usage ADD COLUMN user_id INTEGER DEFAULT 1")
    
    conn.commit()
    conn.close()

init_analytics_table()

@router.post("/api/analytics/track")
###@require_user
async def track_usage(request: Request, user_id: int = 1, user_workspace: str = "/home/appdev/claudebuild"):
    """Track API usage"""
    data = await request.json()
    
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        INSERT INTO api_usage (user_id, service, cost, timestamp)
        VALUES (?, ?, ?, ?)
    """, (user_id, data.get('service'), data.get('cost'), datetime.now()))
    
    conn.commit()
    conn.close()
    
    return {"status": "success"}

@router.get("/api/analytics/costs")
###@require_user
async def get_costs(request: Request, user_id: int = 1, user_workspace: str = "/home/appdev/claudebuild"):
    """Get cost breakdown for user"""
    
    if not user_id:
        return {"ai_requests": 0, "total": 0}
    
    conn = get_db()
    cursor = conn.cursor()
    
    # Get this month's data
    first_day = datetime.now().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    
    # AI Requests (Claude + GPT)
    cursor.execute("""
        SELECT COALESCE(SUM(cost), 0)
        FROM api_usage
        WHERE user_id = ?
        AND service IN ('claude', 'gpt', 'openai')
        AND timestamp >= ?
    """, (user_id, first_day))
    ai_cost = cursor.fetchone()[0]
    
    # Total this month
    cursor.execute("""
        SELECT COALESCE(SUM(cost), 0)
        FROM api_usage
        WHERE user_id = ?
        AND timestamp >= ?
    """, (user_id, first_day))
    total_month = cursor.fetchone()[0]
    
    # Total all time
    cursor.execute("""
        SELECT COALESCE(SUM(cost), 0)
        FROM api_usage
        WHERE user_id = ?
    """, (user_id,))
    total_all_time = cursor.fetchone()[0]
    
    # Calculate daily average
    cursor.execute("""
        SELECT COUNT(DISTINCT DATE(timestamp))
        FROM api_usage
        WHERE user_id = ?
        AND timestamp >= ?
    """, (user_id, first_day))
    days_active = cursor.fetchone()[0] or 1
    
    conn.close()
    
    return {
        "ai_requests": round(ai_cost, 2),
        "total_month": round(total_month, 2),
        "total_all_time": round(total_all_time, 2),
        "daily_average": round(total_month / days_active, 2)
    }

@router.get("/api/analytics/usage-history")
###@require_user
async def get_usage_history(request: Request, user_id: int = 1, user_workspace: str = "/home/appdev/claudebuild"):
    """Get usage history for user"""
    
    if not user_id:
        return {"history": []}
    
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT DATE(timestamp) as date, SUM(cost) as cost
        FROM api_usage
        WHERE user_id = ?
        GROUP BY DATE(timestamp)
        ORDER BY date DESC
        LIMIT 30
    """, (user_id,))
    
    history = [{"date": row[0], "cost": row[1]} for row in cursor.fetchall()]
    conn.close()
    
    return {"history": history}
