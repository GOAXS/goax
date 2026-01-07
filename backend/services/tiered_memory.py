"""
GOAX Tiered Memory System
Remembers everything, summarizes intelligently, retrieves smartly
"""

import sqlite3
import json
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import re

class TieredMemory:
    def __init__(self, db_path="/home/appdev/claudebuild/backend/database.db"):
        self.db_path = db_path
        self.init_tables()
    
    def get_conn(self):
        return sqlite3.connect(self.db_path)
    
    def init_tables(self):
        conn = self.get_conn()
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS memory_summaries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                project_id TEXT DEFAULT 'default',
                layer TEXT NOT NULL,
                time_start DATETIME,
                time_end DATETIME,
                summary TEXT NOT NULL,
                keywords TEXT,
                message_count INTEGER DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            
            CREATE TABLE IF NOT EXISTS user_knowledge (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                project_id TEXT DEFAULT 'default',
                category TEXT NOT NULL,
                key TEXT NOT NULL,
                value TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(user_id, project_id, category, key)
            );
            
            CREATE TABLE IF NOT EXISTS task_memory (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                project_id TEXT DEFAULT 'default',
                task_name TEXT NOT NULL,
                task_description TEXT,
                status TEXT DEFAULT 'active',
                progress TEXT,
                files_involved TEXT,
                started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            
            CREATE TABLE IF NOT EXISTS recent_actions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                action_type TEXT NOT NULL,
                file_path TEXT,
                details TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            
            CREATE INDEX IF NOT EXISTS idx_summaries_user ON memory_summaries(user_id, layer);
            CREATE INDEX IF NOT EXISTS idx_knowledge_user ON user_knowledge(user_id, project_id);
            CREATE INDEX IF NOT EXISTS idx_task_user ON task_memory(user_id, status);
            CREATE INDEX IF NOT EXISTS idx_actions_user ON recent_actions(user_id);
        """)
        conn.commit()
        conn.close()
    
    def get_super_hot(self, user_id: int, limit: int = 50) -> List[Dict]:
        """Get last 50 messages verbatim"""
        conn = self.get_conn()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT role, content, created_at 
            FROM chat_messages 
            WHERE user_id = ? 
            ORDER BY id DESC 
            LIMIT ?
        """, (user_id, limit))
        messages = [{"role": r[0], "content": r[1][:3000], "time": r[2]} for r in cursor.fetchall()]
        conn.close()
        return list(reversed(messages))
    
    def get_active_task(self, user_id: int) -> Optional[Dict]:
        """Get current active task"""
        conn = self.get_conn()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT task_name, task_description, progress, files_involved, started_at
            FROM task_memory WHERE user_id = ? AND status = 'active'
            ORDER BY updated_at DESC LIMIT 1
        """, (user_id,))
        row = cursor.fetchone()
        conn.close()
        if row:
            return {"task": row[0], "description": row[1], "progress": row[2],
                    "files": json.loads(row[3]) if row[3] else [], "started": row[4]}
        return None
    
    def start_task(self, user_id: int, task_name: str, description: str = "", project_id: str = 'default'):
        """Start a new task"""
        conn = self.get_conn()
        cursor = conn.cursor()
        cursor.execute("UPDATE task_memory SET status='paused' WHERE user_id=? AND status='active'", (user_id,))
        cursor.execute("INSERT INTO task_memory (user_id, project_id, task_name, task_description) VALUES (?,?,?,?)",
            (user_id, project_id, task_name, description))
        conn.commit()
        conn.close()
    
    def complete_task(self, user_id: int):
        """Complete current task"""
        conn = self.get_conn()
        conn.execute("UPDATE task_memory SET status='completed' WHERE user_id=? AND status='active'", (user_id,))
        conn.commit()
        conn.close()
    
    def log_action(self, user_id: int, action_type: str, details: Dict):
        """Log an action for immediate recall"""
        conn = self.get_conn()
        cursor = conn.cursor()
        cursor.execute("INSERT INTO recent_actions (user_id, action_type, file_path, details) VALUES (?,?,?,?)",
            (user_id, action_type, details.get('file'), json.dumps(details)))
        cursor.execute("""DELETE FROM recent_actions WHERE user_id=? AND id NOT IN 
            (SELECT id FROM recent_actions WHERE user_id=? ORDER BY id DESC LIMIT 20)""", (user_id, user_id))
        conn.commit()
        conn.close()
    
    def get_recent_actions(self, user_id: int, limit: int = 5) -> List[Dict]:
        """Get recent actions"""
        conn = self.get_conn()
        cursor = conn.cursor()
        cursor.execute("SELECT action_type, file_path, details, created_at FROM recent_actions WHERE user_id=? ORDER BY id DESC LIMIT ?",
            (user_id, limit))
        actions = [{"action": r[0], "file": r[1], "details": json.loads(r[2]) if r[2] else {}, "time": r[3]} for r in cursor.fetchall()]
        conn.close()
        return actions
    
    def get_frozen(self, user_id: int, project_id: str = 'default') -> Dict:
        """Get permanent knowledge"""
        conn = self.get_conn()
        cursor = conn.cursor()
        cursor.execute("SELECT category, key, value FROM user_knowledge WHERE user_id=? AND project_id=?", (user_id, project_id))
        knowledge = {"preferences": {}, "decisions": {}, "architecture": {}, "facts": {}}
        for row in cursor.fetchall():
            cat = row[0] if row[0] in knowledge else "facts"
            knowledge[cat][row[1]] = row[2]
        conn.close()
        return knowledge
    
    def learn(self, user_id: int, category: str, key: str, value: str, project_id: str = 'default'):
        """Learn something about user/project"""
        conn = self.get_conn()
        conn.execute("""INSERT INTO user_knowledge (user_id, project_id, category, key, value) VALUES (?,?,?,?,?)
            ON CONFLICT(user_id, project_id, category, key) DO UPDATE SET value=excluded.value, updated_at=CURRENT_TIMESTAMP""",
            (user_id, project_id, category, key, value))
        conn.commit()
        conn.close()
    
    def search_memories(self, user_id: int, query: str, limit: int = 5) -> List[Dict]:
        """Smart search across all memories"""
        conn = self.get_conn()
        cursor = conn.cursor()
        results = []
        
        keywords = [w for w in re.findall(r"\b\w+\b", query.lower()) if len(w) > 3]
        
        for kw in keywords[:5]:
            cursor.execute("""SELECT 'summary' as src, summary as content FROM memory_summaries 
                WHERE user_id=? AND (summary LIKE ? OR keywords LIKE ?) LIMIT 3""",
                (user_id, f"%{kw}%", f"%{kw}%"))
            results.extend([{"source": r[0], "content": r[1]} for r in cursor.fetchall()])
            
            cursor.execute("""SELECT 'knowledge' as src, key || ': ' || value as content FROM user_knowledge 
                WHERE user_id=? AND (key LIKE ? OR value LIKE ?) LIMIT 3""",
                (user_id, f"%{kw}%", f"%{kw}%"))
            results.extend([{"source": r[0], "content": r[1]} for r in cursor.fetchall()])
            
            cursor.execute("""SELECT 'chat' as src, content FROM chat_messages 
                WHERE user_id=? AND content LIKE ? ORDER BY id DESC LIMIT 3""",
                (user_id, f"%{kw}%"))
            results.extend([{"source": r[0], "content": r[1][:200]} for r in cursor.fetchall()])
        
        conn.close()
        seen = set()
        unique = []
        for r in results:
            key = r["content"][:50]
            if key not in seen:
                seen.add(key)
                unique.append(r)
        return unique[:limit]
    
    def build_context_for_claude(self, user_id: int, message: str, project_id: str = 'default') -> str:
        """Build comprehensive context from all memory layers"""
        parts = []
        
        # Active Task
        task = self.get_active_task(user_id)
        if task:
            parts.append(f"🎯 ACTIVE TASK: {task['task']}")
            if task.get('progress'):
                parts.append(f"   Progress: {task['progress']}")
            if task.get('files'):
                parts.append(f"   Files: {', '.join(task['files'][:3])}")
        
        # Recent Actions
        actions = self.get_recent_actions(user_id, 3)
        if actions:
            parts.append("📍 RECENT ACTIONS:")
            for a in actions:
                parts.append(f"   - {a['action']}: {a.get('file', 'N/A')}")
        
        # Knowledge
        knowledge = self.get_frozen(user_id, project_id)
        if knowledge.get('preferences'):
            prefs = "; ".join([f"{k}: {v}" for k, v in list(knowledge['preferences'].items())[:3]])
            parts.append(f"⚙️ PREFERENCES: {prefs}")
        if knowledge.get('architecture'):
            arch = "; ".join([f"{k}: {v}" for k, v in list(knowledge['architecture'].items())[:3]])
            parts.append(f"🏗️ PROJECT: {arch}")
        
        # Smart search for relevant context
        relevant = self.search_memories(user_id, message, limit=3)
        if relevant:
            parts.append("📚 RELEVANT:")
            for r in relevant:
                parts.append(f"   - {r['content'][:150]}")
        
        return "\n".join(parts) if parts else ""

# Global instance
tiered_memory = TieredMemory()
