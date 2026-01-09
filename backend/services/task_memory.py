"""
GOAX 100% Memory Solutions
Ensures AI never forgets tasks, no matter how complex
"""

import sqlite3
import json
import os
from datetime import datetime
from typing import List, Dict, Optional

class TaskMemory:
    """
    5 Solutions for 100% Task Memory:
    1. Task Tree - Hierarchical tracking
    2. Forced Context Injection - Always inject pending tasks
    3. Completion Gate - Block false "done" claims
    4. Periodic Summary - Auto-remind progress
    5. Task Preservation - Never compress task list
    """
    
    def __init__(self, db_path="/home/appdev/claudebuild/backend/database.db"):
        self.db_path = db_path
        self.init_tables()
    
    def get_conn(self):
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn
    
    def init_tables(self):
        """Initialize task memory tables"""
        conn = self.get_conn()
        conn.executescript("""
            -- Hierarchical Task Tree
            CREATE TABLE IF NOT EXISTS task_tree (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id TEXT NOT NULL,
                task_id TEXT NOT NULL,
                parent_id TEXT,
                task_name TEXT NOT NULL,
                description TEXT,
                status TEXT DEFAULT 'pending',
                priority INTEGER DEFAULT 50,
                verification_command TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                completed_at TEXT,
                UNIQUE(project_id, task_id)
            );
            
            -- Mandatory Context (never compressed)
            CREATE TABLE IF NOT EXISTS mandatory_context (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id TEXT NOT NULL,
                context_key TEXT NOT NULL,
                context_value TEXT NOT NULL,
                never_compress BOOLEAN DEFAULT TRUE,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(project_id, context_key)
            );
            
            -- Progress Snapshots (for periodic summary)
            CREATE TABLE IF NOT EXISTS progress_snapshots (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id TEXT NOT NULL,
                snapshot_at TEXT DEFAULT CURRENT_TIMESTAMP,
                total_tasks INTEGER,
                completed_tasks INTEGER,
                pending_summary TEXT,
                message_count INTEGER
            );
            
            -- Completion Attempts (for gate)
            CREATE TABLE IF NOT EXISTS completion_attempts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                project_id TEXT NOT NULL,
                attempted_at TEXT DEFAULT CURRENT_TIMESTAMP,
                claimed_status TEXT,
                actual_status TEXT,
                was_blocked BOOLEAN,
                pending_tasks TEXT
            );
            
            CREATE INDEX IF NOT EXISTS idx_task_tree_project ON task_tree(project_id, status);
            CREATE INDEX IF NOT EXISTS idx_mandatory_context ON mandatory_context(project_id);
        """)
        conn.commit()
        conn.close()
    
    # ==================== 1. TASK TREE ====================
    
    def register_task_tree(self, project_id: str, tasks: List[Dict]) -> Dict:
        """
        Register complete hierarchical task tree at project start
        
        Example:
        tasks = [
            {"id": "1", "name": "Pipeline", "subtasks": [
                {"id": "1.1", "name": "Intent validation"},
                {"id": "1.2", "name": "Contract validation"}
            ]},
            {"id": "2", "name": "Recovery", "subtasks": [...]}
        ]
        """
        conn = self.get_conn()
        cursor = conn.cursor()
        
        registered = 0
        
        def insert_task(task: Dict, parent_id: str = None, depth: int = 0):
            nonlocal registered
            task_id = task.get("id", str(registered + 1))
            
            cursor.execute("""
                INSERT OR REPLACE INTO task_tree 
                (project_id, task_id, parent_id, task_name, description, 
                 priority, verification_command, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
            """, (
                project_id, task_id, parent_id,
                task.get("name"), task.get("description"),
                task.get("priority", 50 - depth * 10),
                task.get("verification_command")
            ))
            registered += 1
            
            for subtask in task.get("subtasks", []):
                insert_task(subtask, task_id, depth + 1)
        
        for task in tasks:
            insert_task(task)
        
        conn.commit()
        conn.close()
        
        # Also save to mandatory context
        self.set_mandatory_context(
            project_id, 
            "task_count", 
            str(registered)
        )
        
        return {"registered": registered, "project_id": project_id}
    
    def get_task_tree(self, project_id: str, include_completed: bool = False) -> Dict:
        """Get full task tree with status"""
        conn = self.get_conn()
        cursor = conn.cursor()
        
        if include_completed:
            cursor.execute("""
                SELECT * FROM task_tree WHERE project_id = ?
                ORDER BY task_id
            """, (project_id,))
        else:
            cursor.execute("""
                SELECT * FROM task_tree WHERE project_id = ? AND status != 'completed'
                ORDER BY task_id
            """, (project_id,))
        
        tasks = [dict(row) for row in cursor.fetchall()]
        
        # Build tree structure
        task_map = {t["task_id"]: {**t, "subtasks": []} for t in tasks}
        roots = []
        
        for task in tasks:
            if task["parent_id"] and task["parent_id"] in task_map:
                task_map[task["parent_id"]]["subtasks"].append(task_map[task["task_id"]])
            else:
                roots.append(task_map[task["task_id"]])
        
        # Get counts
        cursor.execute("""
            SELECT status, COUNT(*) FROM task_tree 
            WHERE project_id = ? GROUP BY status
        """, (project_id,))
        counts = {row[0]: row[1] for row in cursor.fetchall()}
        
        conn.close()
        
        total = sum(counts.values())
        completed = counts.get("completed", 0)
        
        return {
            "project_id": project_id,
            "tree": roots,
            "flat": tasks,
            "total": total,
            "completed": completed,
            "pending": total - completed,
            "completion_rate": f"{round((completed/max(1,total))*100, 1)}%"
        }
    
    def update_task(self, project_id: str, task_id: str, 
                   status: str = None, notes: str = None) -> Dict:
        """Update task status"""
        conn = self.get_conn()
        cursor = conn.cursor()
        
        updates = []
        params = []
        
        if status:
            updates.append("status = ?")
            params.append(status)
            if status == "completed":
                updates.append("completed_at = ?")
                params.append(datetime.now().isoformat())
        
        if not updates:
            return {"updated": False, "error": "Nothing to update"}
        
        params.extend([project_id, task_id])
        
        cursor.execute(f"""
            UPDATE task_tree SET {", ".join(updates)}
            WHERE project_id = ? AND task_id = ?
        """, params)
        
        conn.commit()
        updated = cursor.rowcount > 0
        conn.close()
        
        return {"updated": updated, "task_id": task_id, "status": status}
    
    def complete_task(self, project_id: str, task_id: str) -> Dict:
        """Mark task as complete, also complete parent if all children done"""
        result = self.update_task(project_id, task_id, status="completed")
        
        # Check if parent can be auto-completed
        conn = self.get_conn()
        cursor = conn.cursor()
        
        # Get parent
        cursor.execute("""
            SELECT parent_id FROM task_tree 
            WHERE project_id = ? AND task_id = ?
        """, (project_id, task_id))
        row = cursor.fetchone()
        
        if row and row["parent_id"]:
            parent_id = row["parent_id"]
            
            # Check if all siblings complete
            cursor.execute("""
                SELECT COUNT(*) FROM task_tree 
                WHERE project_id = ? AND parent_id = ? AND status != 'completed'
            """, (project_id, parent_id))
            
            pending = cursor.fetchone()[0]
            
            if pending == 0:
                # Auto-complete parent
                cursor.execute("""
                    UPDATE task_tree SET status = 'completed', completed_at = ?
                    WHERE project_id = ? AND task_id = ?
                """, (datetime.now().isoformat(), project_id, parent_id))
                conn.commit()
                result["parent_auto_completed"] = parent_id
        
        conn.close()
        return result
    
    # ==================== 2. FORCED CONTEXT INJECTION ====================
    
    def set_mandatory_context(self, project_id: str, key: str, value: str) -> Dict:
        """Set context that MUST be included in every prompt"""
        conn = self.get_conn()
        cursor = conn.cursor()
        
        cursor.execute("""
            INSERT OR REPLACE INTO mandatory_context 
            (project_id, context_key, context_value, updated_at)
            VALUES (?, ?, ?, ?)
        """, (project_id, key, value, datetime.now().isoformat()))
        
        conn.commit()
        conn.close()
        
        return {"saved": True, "key": key}
    
    def get_forced_context(self, project_id: str) -> str:
        """
        Get context that MUST be injected into EVERY prompt
        This is the key to 100% memory
        """
        conn = self.get_conn()
        cursor = conn.cursor()
        
        parts = []
        
        # 1. Get mandatory context items
        cursor.execute("""
            SELECT context_key, context_value FROM mandatory_context
            WHERE project_id = ? AND never_compress = TRUE
        """, (project_id,))
        
        mandatory = {row[0]: row[1] for row in cursor.fetchall()}
        
        # 2. Get pending tasks (ALWAYS include)
        cursor.execute("""
            SELECT task_id, task_name FROM task_tree 
            WHERE project_id = ? AND status = 'pending'
            ORDER BY priority DESC, task_id
            LIMIT 30
        """, (project_id,))
        pending_tasks = cursor.fetchall()
        
        # 3. Get completion stats
        cursor.execute("""
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
            FROM task_tree WHERE project_id = ?
        """, (project_id,))
        stats = cursor.fetchone()
        
        conn.close()
        
        # Build forced context
        total = stats["total"] or 0
        completed = stats["completed"] or 0
        pending = total - completed
        
        if total == 0:
            return ""
        
        context = f"""
╔══════════════════════════════════════════════════════════════════╗
║  ⚠️  MANDATORY CONTEXT - DO NOT IGNORE                          ║
╠══════════════════════════════════════════════════════════════════╣
║  Project: {project_id}
║  Progress: {completed}/{total} tasks ({round((completed/total)*100, 1)}%)
║  PENDING: {pending} tasks remaining
╠══════════════════════════════════════════════════════════════════╣
║  PENDING TASKS (must complete these):
"""
        
        for task in pending_tasks[:15]:
            context += f"║    [ ] {task['task_id']}: {task['task_name']}\n"
        
        if len(pending_tasks) > 15:
            context += f"║    ... and {len(pending_tasks) - 15} more tasks\n"
        
        context += "╚══════════════════════════════════════════════════════════════════╝"
        
        return context
    
    # ==================== 3. COMPLETION GATE ====================
    
    def check_completion_gate(self, project_id: str, claimed_message: str) -> Dict:
        """
        Check if AI can claim completion
        Call this BEFORE allowing "done", "complete", "finished" messages
        """
        # Check for completion words
        completion_words = ["done", "complete", "finished", "all set", 
                          "100%", "fully implemented", "everything is"]
        
        message_lower = claimed_message.lower()
        has_completion_claim = any(word in message_lower for word in completion_words)
        
        if not has_completion_claim:
            return {"gate_triggered": False}
        
        # Gate triggered - verify actual completion
        tree = self.get_task_tree(project_id)
        
        pending = tree["pending"]
        pending_tasks = [t["task_name"] for t in tree["flat"] if t["status"] != "completed"][:10]
        
        # Log the attempt
        conn = self.get_conn()
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO completion_attempts 
            (project_id, claimed_status, actual_status, was_blocked, pending_tasks)
            VALUES (?, ?, ?, ?, ?)
        """, (
            project_id,
            claimed_message[:200],
            f"{tree['completed']}/{tree['total']}",
            pending > 0,
            json.dumps(pending_tasks)
        ))
        conn.commit()
        conn.close()
        
        if pending > 0:
            return {
                "gate_triggered": True,
                "blocked": True,
                "reason": f"Cannot claim completion. {pending} tasks still pending.",
                "pending_tasks": pending_tasks,
                "corrected_message": f"⚠️ Not complete yet. {pending} tasks remaining: {', '.join(pending_tasks[:5])}"
            }
        
        return {
            "gate_triggered": True,
            "blocked": False,
            "verified": True,
            "message": "All tasks completed. Claim is valid."
        }
    
    # ==================== 4. PERIODIC SUMMARY ====================
    
    def get_periodic_summary(self, project_id: str, message_count: int = 0) -> Optional[str]:
        """
        Generate summary every N messages
        Returns None if not time for summary yet
        """
        conn = self.get_conn()
        cursor = conn.cursor()
        
        # Check last snapshot
        cursor.execute("""
            SELECT message_count FROM progress_snapshots 
            WHERE project_id = ? ORDER BY id DESC LIMIT 1
        """, (project_id,))
        
        row = cursor.fetchone()
        last_count = row["message_count"] if row else 0
        
        # Generate summary every 10 messages
        if message_count - last_count < 10:
            conn.close()
            return None
        
        # Get current stats
        cursor.execute("""
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
            FROM task_tree WHERE project_id = ?
        """, (project_id,))
        stats = cursor.fetchone()
        
        # Get pending task names
        cursor.execute("""
            SELECT task_name FROM task_tree 
            WHERE project_id = ? AND status = 'pending'
            LIMIT 5
        """, (project_id,))
        pending = [row[0] for row in cursor.fetchall()]
        
        # Save snapshot
        summary = f"Completed: {stats['completed']}/{stats['total']}. Pending: {', '.join(pending)}"
        cursor.execute("""
            INSERT INTO progress_snapshots 
            (project_id, total_tasks, completed_tasks, pending_summary, message_count)
            VALUES (?, ?, ?, ?, ?)
        """, (project_id, stats["total"], stats["completed"], summary, message_count))
        conn.commit()
        conn.close()
        
        total = stats["total"] or 0
        completed = stats["completed"] or 0
        
        if total == 0:
            return None
        
        return f"""
📊 PROGRESS UPDATE ({message_count} messages)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Completed: {completed}/{total} ({round((completed/total)*100, 1)}%)
Still pending: {', '.join(pending[:5])}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"""
    
    # ==================== 5. TASK PRESERVATION ====================
    
    def get_preserved_tasks(self, project_id: str) -> str:
        """
        Get task list that should NEVER be compressed
        This survives context compaction
        """
        conn = self.get_conn()
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT task_id, task_name, status FROM task_tree 
            WHERE project_id = ?
            ORDER BY task_id
        """, (project_id,))
        
        tasks = cursor.fetchall()
        conn.close()
        
        if not tasks:
            return ""
        
        # Build preserved list
        lines = ["[PRESERVED TASK LIST - DO NOT COMPRESS]"]
        
        for task in tasks:
            status_icon = "✓" if task["status"] == "completed" else "○"
            lines.append(f"  {status_icon} {task['task_id']}: {task['task_name']}")
        
        lines.append("[END PRESERVED LIST]")
        
        return "\n".join(lines)
    
    # ==================== UNIFIED CONTEXT ====================
    
    def get_full_context(self, project_id: str, message_count: int = 0) -> Dict:
        """
        Get all context needed for 100% memory
        Call this at START of every AI response generation
        """
        return {
            "forced_context": self.get_forced_context(project_id),
            "preserved_tasks": self.get_preserved_tasks(project_id),
            "periodic_summary": self.get_periodic_summary(project_id, message_count),
            "task_tree": self.get_task_tree(project_id)
        }


# Global instance
task_memory = TaskMemory()

print("✅ Task Memory System loaded (100% memory solutions)")
