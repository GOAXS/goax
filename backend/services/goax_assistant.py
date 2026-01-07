import re
import sqlite3
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import json

class GOAXAssistant:
    """Smart assistant layer that detects history queries and retrieves relevant context"""
    
    def __init__(self, db_path='/home/appdev/claudebuild/backend/database.db'):
        self.db_path = db_path
    
    def detect_query_type(self, user_message: str) -> Optional[str]:
        """Detect if user is asking about history or wants to continue a task"""
        
        patterns = {
            'continue_task': r'\b(continue|resume|work on|pick up|keep working|go back to)\b.*\b(task|feature|project|card)\b',
            'past_decision': r'\b(what did we|remind me|do you remember|what was|tell me about)\b',
            'code_reference': r'\b(where is|show me|find|locate)\b.*\b(code|file|function|script)\b',
            'timeline': r'\b(when did|how long|timeline|progress|history)\b',
            'summary': r'\b(summarize|recap|overview|what have we|what did we do)\b',
            'planning_board': r'\b(planning|board|cards|tasks list)\b'
        }
        
        message_lower = user_message.lower()
        
        for query_type, pattern in patterns.items():
            if re.search(pattern, message_lower):
                return query_type
        
        return None
    
    def search_live_chat(self, query: str, limit: int = 10) -> List[Dict]:
        """Search current hour's live chat"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        # Search in live chat (not archived)
        cursor.execute("""
            SELECT id, timestamp, role, content, tags, planning_card_id
            FROM chat_messages
            WHERE archived = 0
            AND content LIKE ?
            ORDER BY timestamp DESC
            LIMIT ?
        """, (f'%{query}%', limit))
        
        results = [dict(row) for row in cursor.fetchall()]
        conn.close()
        
        return results
    
    def search_hourly_summaries(self, query: str, hours_back: int = 24) -> List[Dict]:
        """Search hourly summaries from last 24 hours"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        cutoff = datetime.now() - timedelta(hours=hours_back)
        
        cursor.execute("""
            SELECT id, hour_start, hour_end, summary, key_decisions, 
                   tasks_created, tasks_completed, code_changes
            FROM hourly_summaries
            WHERE hour_start >= ?
            AND (summary LIKE ? 
                 OR key_decisions LIKE ? 
                 OR code_changes LIKE ?)
            ORDER BY hour_start DESC
        """, (cutoff, f'%{query}%', f'%{query}%', f'%{query}%'))
        
        results = [dict(row) for row in cursor.fetchall()]
        conn.close()
        
        return results
    
    def search_daily_summaries(self, query: str, days_back: int = 7) -> List[Dict]:
        """Search daily summaries from last 7 days"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        cutoff = datetime.now() - timedelta(days=days_back)
        
        cursor.execute("""
            SELECT id, date, summary, accomplishments, decisions
            FROM daily_summaries
            WHERE date >= ?
            AND (summary LIKE ? OR accomplishments LIKE ? OR decisions LIKE ?)
            ORDER BY date DESC
        """, (cutoff, f'%{query}%', f'%{query}%', f'%{query}%'))
        
        results = [dict(row) for row in cursor.fetchall()]
        conn.close()
        
        return results
    
    def search_weekly_summaries(self, query: str, weeks_back: int = 4) -> List[Dict]:
        """Search weekly summaries"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        cutoff = datetime.now() - timedelta(weeks=weeks_back)
        
        cursor.execute("""
            SELECT id, week_start, week_end, summary, milestones, features_completed
            FROM weekly_summaries
            WHERE week_start >= ?
            AND (summary LIKE ? OR milestones LIKE ?)
            ORDER BY week_start DESC
        """, (cutoff, f'%{query}%', f'%{query}%'))
        
        results = [dict(row) for row in cursor.fetchall()]
        conn.close()
        
        return results
    
    def get_planning_card_context(self, card_id: int) -> Optional[Dict]:
        """Get planning card and related chat history"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        # Get card details
        cursor.execute("""
            SELECT * FROM planning_cards WHERE id = ?
        """, (card_id,))
        
        card = cursor.fetchone()
        if not card:
            conn.close()
            return None
        
        # Get related messages
        cursor.execute("""
            SELECT timestamp, role, content
            FROM chat_messages
            WHERE planning_card_id = ?
            ORDER BY timestamp DESC
            LIMIT 20
        """, (card_id,))
        
        messages = [dict(row) for row in cursor.fetchall()]
        conn.close()
        
        return {
            'card': dict(card),
            'related_messages': messages
        }
    
    def search_all_levels(self, query: str, query_type: str) -> Dict:
        """Search across all archive levels based on query type"""
        
        results = {
            'live_chat': [],
            'hourly': [],
            'daily': [],
            'weekly': [],
            'planning': []
        }
        
        # Always search live chat
        results['live_chat'] = self.search_live_chat(query, limit=5)
        
        # Search deeper based on query type
        if query_type in ['timeline', 'summary']:
            results['hourly'] = self.search_hourly_summaries(query, hours_back=24)
            results['daily'] = self.search_daily_summaries(query, days_back=7)
            results['weekly'] = self.search_weekly_summaries(query, weeks_back=4)
        elif query_type in ['past_decision', 'code_reference']:
            results['hourly'] = self.search_hourly_summaries(query, hours_back=48)
            results['daily'] = self.search_daily_summaries(query, days_back=14)
        else:
            results['hourly'] = self.search_hourly_summaries(query, hours_back=24)
        
        return results
    
    def build_context_for_claude(self, user_message: str, search_results: Dict) -> str:
        """Build smart context from search results for Claude"""
        
        context_parts = []
        
        # Recent conversation
        if search_results['live_chat']:
            context_parts.append("=== RECENT CONVERSATION ===")
            for msg in search_results['live_chat'][:5]:
                role = "User" if msg['role'] == 'user' else "Assistant"
                context_parts.append(f"{role}: {msg['content'][:200]}...")
        
        # Relevant hourly summaries
        if search_results['hourly']:
            context_parts.append("\n=== RECENT WORK (Last 24 Hours) ===")
            for summary in search_results['hourly'][:3]:
                hour_time = summary['hour_start']
                context_parts.append(f"\n{hour_time}:")
                context_parts.append(summary['summary'][:300])
        
        # Daily summaries for deeper context
        if search_results['daily']:
            context_parts.append("\n=== PREVIOUS DAYS ===")
            for day in search_results['daily'][:2]:
                context_parts.append(f"\n{day['date']}:")
                context_parts.append(day['summary'][:200])
        
        # Weekly for timeline queries
        if search_results['weekly']:
            context_parts.append("\n=== WEEKLY MILESTONES ===")
            for week in search_results['weekly']:
                context_parts.append(f"{week['week_start']} - {week['week_end']}:")
                context_parts.append(week['summary'][:150])
        
        context_parts.append(f"\n=== USER'S CURRENT MESSAGE ===\n{user_message}")
        
        return "\n".join(context_parts)
    
    def get_last_n_messages(self, n: int = 10) -> List[Dict]:
        """Get last N messages from live chat"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT timestamp, role, content
            FROM chat_messages
            WHERE archived = 0
            ORDER BY timestamp DESC
            LIMIT ?
        """, (n,))
        
        results = [dict(row) for row in cursor.fetchall()]
        conn.close()
        
        return list(reversed(results))  # Return in chronological order

