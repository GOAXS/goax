import sqlite3
import json
import re
from datetime import datetime
from typing import Optional, Dict, List

class MemoryManager:
    def __init__(self, db_path="/home/appdev/claudebuild/backend/database.db"):
        self.db_path = db_path
    
    def get_connection(self):
        return sqlite3.connect(self.db_path)
    
    # ============ TRIGGER DETECTION ============
    
    def detect_trigger(self, message: str) -> Optional[Dict]:
        """Detect if message contains memory triggers"""
        message_lower = message.lower()
        
        # Trigger patterns
        triggers = {
            'resume': ['resume', 'continue', 'keep going', "let's continue"],
            'go_back': ['go back to', 'switch to', 'work on'],
            'recall_decision': ['why did we', 'what did we decide', 'remind me about'],
            'recall_info': ['what was my', 'what is my', 'show me my'],
            'status': ['status of', 'where are we', 'how far']
        }
        
        for trigger_type, keywords in triggers.items():
            for keyword in keywords:
                if keyword in message_lower:
                    return {
                        'type': trigger_type,
                        'keyword': keyword,
                        'message': message
                    }
        
        return None
    
    # ============ CONTEXT LOADING ============
    
    def load_project_context(self, user_id: int, project_id: str) -> Optional[Dict]:
        """Load current project context"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT current_task, task_description, modified_files, next_steps, blockers, updated_at
            FROM project_context
            WHERE user_id = ? AND project_id = ?
        """, (user_id, project_id))
        
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            return None
        
        return {
            'current_task': row[0],
            'task_description': row[1],
            'modified_files': json.loads(row[2]) if row[2] else [],
            'next_steps': json.loads(row[3]) if row[3] else [],
            'blockers': json.loads(row[4]) if row[4] else [],
            'updated_at': row[5]
        }
    
    def load_project_knowledge(self, user_id: int, project_id: str) -> Dict:
        """Load project static knowledge"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT category, key, value
            FROM project_knowledge
            WHERE user_id = ? AND project_id = ?
        """, (user_id, project_id))
        
        knowledge = {}
        for row in cursor.fetchall():
            category, key, value = row
            if category not in knowledge:
                knowledge[category] = {}
            knowledge[category][key] = value
        
        conn.close()
        return knowledge
    
    def load_requirements(self, user_id: int, project_id: str, category: Optional[str] = None) -> List[Dict]:
        """Load project requirements"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        if category:
            cursor.execute("""
                SELECT type, category, requirement_text, priority
                FROM requirements
                WHERE user_id = ? AND project_id = ? AND category = ?
                ORDER BY priority DESC
            """, (user_id, project_id, category))
        else:
            cursor.execute("""
                SELECT type, category, requirement_text, priority
                FROM requirements
                WHERE user_id = ? AND project_id = ?
                ORDER BY priority DESC
                LIMIT 10
            """, (user_id, project_id))
        
        requirements = []
        for row in cursor.fetchall():
            requirements.append({
                'type': row[0],
                'category': row[1],
                'text': row[2],
                'priority': row[3]
            })
        
        conn.close()
        return requirements
    
    def load_recent_decisions(self, user_id: int, project_id: str, limit: int = 5) -> List[Dict]:
        """Load recent decisions"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT question, decision, reasoning, decision_date
            FROM decisions_log
            WHERE user_id = ? AND project_id = ?
            ORDER BY decision_date DESC
            LIMIT ?
        """, (user_id, project_id, limit))
        
        decisions = []
        for row in cursor.fetchall():
            decisions.append({
                'question': row[0],
                'decision': row[1],
                'reasoning': row[2],
                'date': row[3]
            })
        
        conn.close()
        return decisions
    
    # ============ CONTEXT BUILDING ============
    
    def build_context_reminder(self, trigger: Dict, user_id: int, project_id: str) -> str:
        """Build context reminder based on trigger type"""
        
        if trigger['type'] == 'resume':
            return self._build_resume_context(user_id, project_id)
        elif trigger['type'] == 'go_back':
            return self._build_project_switch_context(user_id, project_id)
        elif trigger['type'] == 'recall_decision':
            return self._build_decision_recall(user_id, project_id, trigger['message'])
        elif trigger['type'] == 'recall_info':
            return self._build_info_recall(user_id, project_id, trigger['message'])
        elif trigger['type'] == 'status':
            return self._build_status_context(user_id, project_id)
        
        return ""
    
    def _build_resume_context(self, user_id: int, project_id: str) -> str:
        """Build context for resume/continue"""
        context = self.load_project_context(user_id, project_id)
        knowledge = self.load_project_knowledge(user_id, project_id)
        requirements = self.load_requirements(user_id, project_id)
        
        reminder = "[CONTEXT REMINDER - Resuming Work]\n"
        
        if context:
            reminder += f"Current Task: {context['current_task']}\n"
            if context['task_description']:
                reminder += f"Description: {context['task_description']}\n"
            if context['modified_files']:
                reminder += f"Modified Files: {', '.join(context['modified_files'])}\n"
            if context['next_steps']:
                reminder += f"Next Steps:\n"
                for step in context['next_steps']:
                    reminder += f"  - {step}\n"
            if context['blockers']:
                reminder += f"Blockers:\n"
                for blocker in context['blockers']:
                    reminder += f"  - {blocker}\n"
        else:
            reminder += "No active task found.\n"
        
        if knowledge.get('cloud'):
            reminder += f"\nCloud Info:\n"
            for key, value in knowledge['cloud'].items():
                reminder += f"  {key}: {value}\n"
        
        if requirements:
            reminder += f"\nKey Requirements:\n"
            for req in requirements[:3]:  # Top 3 only
                reminder += f"  - {req['text']}\n"
        
        reminder += "[END CONTEXT]\n\n"
        return reminder
    
    def _build_project_switch_context(self, user_id: int, project_id: str) -> str:
        """Build context for switching projects"""
        knowledge = self.load_project_knowledge(user_id, project_id)
        context = self.load_project_context(user_id, project_id)
        
        reminder = f"[SWITCHING TO PROJECT: {project_id}]\n"
        
        if knowledge:
            reminder += "Project Info:\n"
            for category, items in knowledge.items():
                for key, value in items.items():
                    reminder += f"  {key}: {value}\n"
        
        if context and context['current_task']:
            reminder += f"\nCurrent Task: {context['current_task']}\n"
            reminder += f"Status: In Progress\n"
        else:
            reminder += "\nNo active task.\n"
        
        reminder += "[END CONTEXT]\n\n"
        return reminder
    
    def _build_decision_recall(self, user_id: int, project_id: str, message: str) -> str:
        """Build context for decision recall"""
        decisions = self.load_recent_decisions(user_id, project_id, limit=10)
        
        # Try to find relevant decision
        message_lower = message.lower()
        relevant = []
        for decision in decisions:
            if any(word in decision['question'].lower() or word in decision['decision'].lower() 
                   for word in message_lower.split()):
                relevant.append(decision)
        
        if not relevant:
            relevant = decisions[:3]  # Show recent if no match
        
        reminder = "[DECISION RECALL]\n"
        for dec in relevant[:3]:
            reminder += f"\nQuestion: {dec['question']}\n"
            reminder += f"Decision: {dec['decision']}\n"
            if dec['reasoning']:
                reminder += f"Reasoning: {dec['reasoning']}\n"
            reminder += f"Date: {dec['date']}\n"
        
        reminder += "[END CONTEXT]\n\n"
        return reminder
    
    def _build_info_recall(self, user_id: int, project_id: str, message: str) -> str:
        """Build context for info recall (AWS account, etc)"""
        knowledge = self.load_project_knowledge(user_id, project_id)
        
        reminder = "[PROJECT INFORMATION]\n"
        for category, items in knowledge.items():
            reminder += f"\n{category.upper()}:\n"
            for key, value in items.items():
                reminder += f"  {key}: {value}\n"
        
        reminder += "[END CONTEXT]\n\n"
        return reminder
    
    def _build_status_context(self, user_id: int, project_id: str) -> str:
        """Build status summary"""
        context = self.load_project_context(user_id, project_id)
        
        reminder = "[PROJECT STATUS]\n"
        if context:
            reminder += f"Current Task: {context['current_task']}\n"
            reminder += f"Last Updated: {context['updated_at']}\n"
            if context['next_steps']:
                reminder += f"Remaining Steps: {len(context['next_steps'])}\n"
        else:
            reminder += "No active work\n"
        
        reminder += "[END STATUS]\n\n"
        return reminder
    
    # ============ CONTEXT SAVING ============
    
    def save_context(self, user_id: int, project_id: str, context_data: Dict):
        """Save or update project context"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            INSERT OR REPLACE INTO project_context 
            (user_id, project_id, current_task, task_description, modified_files, next_steps, blockers, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            user_id,
            project_id,
            context_data.get('current_task'),
            context_data.get('task_description'),
            json.dumps(context_data.get('modified_files', [])),
            json.dumps(context_data.get('next_steps', [])),
            json.dumps(context_data.get('blockers', [])),
            datetime.now()
        ))
        
        conn.commit()
        conn.close()

# Global instance
memory_manager = MemoryManager()
