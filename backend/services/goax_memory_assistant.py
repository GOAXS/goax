"""
GOAX Memory Assistant
Smart retrieval and summarization using AI
"""

import sqlite3
import json
import re
from datetime import datetime, timedelta
from typing import List, Dict, Optional
from services.tiered_memory import tiered_memory

class GOAXMemoryAssistant:
    """
    GOAX's memory brain - searches, summarizes, and reminds
    """
    
    def __init__(self):
        self.memory = tiered_memory
    
    def analyze_message_intent(self, message: str) -> Dict:
        """Understand what user wants to do"""
        message_lower = message.lower()
        
        intent = {
            "type": "general",
            "needs_context": True,
            "keywords": [],
            "continuation": False,
            "new_task": False
        }
        
        # Check if continuing previous work
        continuation_signals = ['continue', 'keep going', 'go on', 'next', 'then', 
                                'now', 'also', 'and', 'resume', "let's continue"]
        if any(signal in message_lower for signal in continuation_signals):
            intent["continuation"] = True
            intent["needs_context"] = True
        
        # Check if starting new task
        new_task_signals = ['start', 'begin', 'create', 'build', 'make', 'new']
        if any(signal in message_lower for signal in new_task_signals):
            intent["new_task"] = True
        
        # Check if asking about past
        recall_signals = ['what did', 'when did', 'where is', 'remind me', 
                         'what was', 'show me', 'find', 'search']
        if any(signal in message_lower for signal in recall_signals):
            intent["type"] = "recall"
            intent["needs_context"] = True
        
        # Extract keywords
        intent["keywords"] = self._extract_important_words(message)
        
        return intent
    
    def _extract_important_words(self, text: str) -> List[str]:
        """Extract important nouns and verbs"""
        # Technical terms and action words to look for
        tech_patterns = [
            r'\b(component|page|api|database|auth|login|user|form|button|table)\b',
            r'\b(react|python|fastapi|sqlite|docker|stripe|payment)\b',
            r'\b(create|build|add|fix|update|delete|deploy|test)\b',
            r'\b[\w]+\.(jsx?|tsx?|py|css|html)\b',  # File names
        ]
        
        keywords = []
        for pattern in tech_patterns:
            matches = re.findall(pattern, text.lower())
            keywords.extend(matches)
        
        return list(set(keywords))
    
    def get_smart_context(self, user_id: int, message: str, project_id: str = 'default') -> str:
        """Get intelligent context based on message intent"""
        
        intent = self.analyze_message_intent(message)
        context_parts = []
        
        # Always include active task if exists
        task = self.memory.get_active_task(user_id)
        if task:
            context_parts.append(f"🎯 ACTIVE TASK: {task['task']}")
            if task.get('progress'):
                context_parts.append(f"   Progress: {task['progress']}")
        
        # If continuation, get recent work context
        if intent["continuation"]:
            very_hot = self.memory.get_very_hot(user_id, hours=2)
            if very_hot:
                context_parts.append(f"📍 CONTINUING FROM: {very_hot[0]['summary']}")
        
        # If recall, search memories
        if intent["type"] == "recall":
            results = self.memory.search_memories(user_id, message, limit=5)
            if results:
                context_parts.append("🔍 FOUND IN MEMORY:")
                for r in results:
                    context_parts.append(f"   - {r['content'][:150]}")
        
        # Always include user preferences/knowledge
        knowledge = self.memory.get_frozen(user_id, project_id)
        if knowledge.get('preferences'):
            prefs = "; ".join([f"{k}: {v}" for k, v in list(knowledge['preferences'].items())[:3]])
            context_parts.append(f"⚙️ PREFERENCES: {prefs}")
        
        # Search for keyword matches if we have keywords
        if intent["keywords"]:
            keyword_results = self.memory.search_memories(user_id, " ".join(intent["keywords"]), limit=3)
            if keyword_results and intent["type"] != "recall":
                context_parts.append("📚 RELATED:")
                for r in keyword_results[:2]:
                    if r['content'] not in str(context_parts):
                        context_parts.append(f"   - {r['content'][:100]}")
        
        return "\n".join(context_parts) if context_parts else ""
    
    def extract_and_learn(self, user_id: int, message: str, role: str, project_id: str = 'default'):
        """Extract learnable information from messages"""
        
        if role == "assistant":
            return  # Only learn from user messages and actions
        
        message_lower = message.lower()
        
        # Learn preferences
        preference_patterns = [
            (r'i prefer (\w+)', 'general'),
            (r'i like (\w+) better', 'general'),
            (r'use (\w+) instead', 'tech_choice'),
            (r"let's use (\w+)", 'tech_choice'),
            (r'i always (\w+)', 'habit'),
        ]
        
        for pattern, category in preference_patterns:
            match = re.search(pattern, message_lower)
            if match:
                self.memory.learn_preference(user_id, category, match.group(1), project_id)
        
        # Learn decisions
        decision_patterns = [
            (r"decided to (.+?)[\.\,]", "decision"),
            (r"going with (.+?)[\.\,]", "choice"),
            (r"chose (.+?) over", "choice"),
        ]
        
        for pattern, category in decision_patterns:
            match = re.search(pattern, message_lower)
            if match:
                self.memory.learn_decision(user_id, category, match.group(1), project_id)
        
        # Detect task starts
        task_patterns = [
            r"(?:let's|want to|need to|going to) (build|create|add|make|fix) (.+?)[\.\,\?]",
            r"(working on|starting) (.+?)[\.\,\?]",
        ]
        
        for pattern in task_patterns:
            match = re.search(pattern, message_lower)
            if match:
                task_name = f"{match.group(1)} {match.group(2)}"
                self.memory.start_task(user_id, task_name, message[:200], project_id)
                break
    
    def run_periodic_summarization(self, user_id: int):
        """Run scheduled summarization of different memory layers"""
        now = datetime.now()
        
        # Very Hot: Summarize last 30 minutes
        self.memory.summarize_period(
            user_id, 
            layer='very_hot',
            start_time=now - timedelta(minutes=30),
            end_time=now
        )
        
        # Hot: Summarize last 4 hours (if we haven't recently)
        self.memory.summarize_period(
            user_id,
            layer='hot', 
            start_time=now - timedelta(hours=4),
            end_time=now
        )
        
        # Note: Warm and Cold summaries would be run by a cron job daily/weekly

# Global instance
goax_assistant = GOAXMemoryAssistant()
