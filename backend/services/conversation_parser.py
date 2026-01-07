import re
import sqlite3
from datetime import datetime

class ConversationParser:
    """GOAX intelligent conversation parser - creates cards automatically"""
    
    def __init__(self, db_path="/home/appdev/claudebuild/backend/database.db"):
        self.db_path = db_path
    
    def get_connection(self):
        return sqlite3.connect(self.db_path)
    
    def parse_message_for_tasks(self, user_message, assistant_response, user_id=1):
        """
        Analyze conversation and auto-create/update cards
        Returns: list of actions taken
        """
        actions = []
        
        # Detect new feature mentions
        new_tasks = self._detect_new_tasks(user_message)
        for task in new_tasks:
            card_id = self._create_card(task, user_id)
            if card_id:
                actions.append({
                    'type': 'card_created',
                    'card_id': card_id,
                    'title': task['title']
                })
        
        # Detect progress updates
        progress_updates = self._detect_progress(user_message, assistant_response)
        for update in progress_updates:
            self._update_card_progress(update, user_id)
            actions.append({
                'type': 'progress_updated',
                'card': update['card'],
                'progress': update['progress']
            })
        
        # Detect decisions
        decisions = self._detect_decisions(user_message, assistant_response)
        for decision in decisions:
            self._save_decision(decision, user_id)
            actions.append({
                'type': 'decision_finalized',
                'decision': decision['text']
            })
        
        return actions
    
    def _detect_new_tasks(self, message):
        """Detect when user mentions new features/tasks"""
        tasks = []
        
        # Patterns for new task detection
        patterns = [
            r"(?:let'?s|we should|need to|want to|going to) (?:add|build|create|implement|make) (?:a |an )?(.+?)(?:\.|$|,)",
            r"(?:add|build|create|implement) (.+?) (?:feature|system|component|page)",
            r"new feature:? (.+?)(?:\.|$)",
        ]
        
        message_lower = message.lower()
        
        for pattern in patterns:
            matches = re.finditer(pattern, message_lower, re.IGNORECASE)
            for match in matches:
                task_name = match.group(1).strip()
                # Clean up common words
                task_name = re.sub(r'^(a|an|the) ', '', task_name)
                
                if len(task_name) > 3 and len(task_name) < 100:  # Reasonable length
                    tasks.append({
                        'title': task_name.title(),
                        'description': f'Mentioned in chat: "{message[:100]}..."',
                        'assignee': 'GOAX'
                    })
        
        return tasks
    
    def _detect_progress(self, user_message, assistant_response):
        """Detect progress updates"""
        updates = []
        
        # Patterns for completion
        completion_patterns = [
            (r"(?:finished|completed|done with) (.+)", 100),
            (r"(.+?) is (?:done|complete|finished)", 100),
            (r"working on (.+)", 50),
            (r"started (.+)", 30),
        ]
        
        combined = user_message + " " + assistant_response
        
        for pattern, progress in completion_patterns:
            matches = re.finditer(pattern, combined.lower())
            for match in matches:
                task_name = match.group(1).strip()
                updates.append({
                    'card': task_name,
                    'progress': progress
                })
        
        return updates
    
    def _detect_decisions(self, user_message, assistant_response):
        """Detect finalized decisions"""
        decisions = []
        
        # Look for question-answer patterns
        lines = (user_message + "\n" + assistant_response).split('\n')
        
        for i, line in enumerate(lines):
            if '?' in line and i + 1 < len(lines):
                question = line.strip()
                answer = lines[i + 1].strip()
                
                # If answer doesn't have a question, it's likely a decision
                if '?' not in answer and len(answer) > 5:
                    decisions.append({
                        'question': question,
                        'text': answer
                    })
        
        # Also detect explicit decisions
        decision_patterns = [
            r"(?:use|using|go with|decided on) (.+?)(?:\.|$)",
            r"(?:yes|okay|sure),? (.+?)(?:\.|$)",
        ]
        
        for pattern in decision_patterns:
            matches = re.finditer(pattern, user_message.lower())
            for match in matches:
                decision_text = match.group(1).strip()
                if len(decision_text) > 5:
                    decisions.append({
                        'question': None,
                        'text': decision_text
                    })
        
        return decisions
    
    def _create_card(self, task, user_id):
        """Create new planning card"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        # Check if similar card already exists
        cursor.execute("""
            SELECT id FROM planning_cards 
            WHERE user_id = ? AND LOWER(title) LIKE ?
            LIMIT 1
        """, (user_id, f"%{task['title'].lower()}%"))
        
        existing = cursor.fetchone()
        if existing:
            conn.close()
            return None  # Don't create duplicate
        
        # Create new card
        cursor.execute("""
            INSERT INTO planning_cards 
            (user_id, title, description, assignees, status)
            VALUES (?, ?, ?, ?, 'todo')
        """, (user_id, task['title'], task.get('description', ''), task.get('assignee', 'GOAX')))
        
        card_id = cursor.lastrowid
        
        # Link the conversation that created this card
        cursor.execute("""
            INSERT INTO card_messages (card_id, role, content)
            VALUES (?, 'goax', ?)
        """, (card_id, f"Card created from conversation: {task.get('description', '')}"))
        
        conn.commit()
        conn.close()
        
        return card_id
    
    def _update_card_progress(self, update, user_id):
        """Update card progress"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        # Find matching card
        cursor.execute("""
            SELECT id, progress FROM planning_cards
            WHERE user_id = ? AND LOWER(title) LIKE ?
            LIMIT 1
        """, (user_id, f"%{update['card'].lower()}%"))
        
        card = cursor.fetchone()
        if card:
            card_id, current_progress = card
            new_progress = max(current_progress, update['progress'])
            
            # Update status based on progress
            status = 'done' if new_progress >= 100 else 'in_progress' if new_progress > 0 else 'todo'
            
            cursor.execute("""
                UPDATE planning_cards
                SET progress = ?, status = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            """, (new_progress, status, card_id))
            
            conn.commit()
        
        conn.close()
    
    def _save_decision(self, decision, user_id):
        """Save finalized decision to relevant card"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        # Try to find card by matching decision keywords to card titles
        decision_keywords = decision['text'].lower().split()[:3]  # First 3 words
        
        card_id = None
        for keyword in decision_keywords:
            if len(keyword) > 3:  # Skip short words
                cursor.execute("""
                    SELECT id FROM planning_cards
                    WHERE user_id = ? AND LOWER(title) LIKE ?
                    ORDER BY updated_at DESC
                    LIMIT 1
                """, (user_id, f"%{keyword}%"))
                
                result = cursor.fetchone()
                if result:
                    card_id = result[0]
                    break
        
        # If no match, use most recent card
        if not card_id:
            cursor.execute("""
                SELECT id FROM planning_cards
                WHERE user_id = ?
                ORDER BY updated_at DESC
                LIMIT 1
            """, (user_id,))
            
            result = cursor.fetchone()
            if result:
                card_id = result[0]
        
        if card_id:
            cursor.execute("""
                INSERT INTO card_decisions (card_id, question, decision_text)
                VALUES (?, ?, ?)
            """, (card_id, decision.get('question'), decision['text']))
            
            conn.commit()
        
        conn.close()
    
    def link_conversation_to_card(self, card_id, role, content):
        """Link a conversation message to a specific card"""
        conn = self.get_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            INSERT INTO card_messages (card_id, role, content)
            VALUES (?, ?, ?)
        """, (card_id, role, content))
        
        conn.commit()
        conn.close()


    def detect_relationships(self, user_message, assistant_response, user_id):
        """Detect relationships between cards from conversation"""
        relationships = []
        
        # Keywords that indicate dependencies
        dependency_keywords = [
            (r'(.+?)\s+(?:needs|requires|depends on)\s+(.+?)(?:\.|$)', 'depends_on'),
            (r'(.+?)\s+(?:connects to|links to|integrates with)\s+(.+?)(?:\.|$)', 'connects_to'),
            (r'(.+?)\s+(?:uses|utilizing)\s+(.+?)(?:\.|$)', 'uses'),
        ]
        
        combined = user_message + " " + assistant_response
        
        for pattern, rel_type in dependency_keywords:
            matches = re.finditer(pattern, combined.lower())
            for match in matches:
                from_feature = match.group(1).strip()
                to_feature = match.group(2).strip()
                
                # Find cards matching these features
                conn = self.get_connection()
                cursor = conn.cursor()
                
                # Use first 3 words for better matching
                from_words = ' '.join(from_feature.split()[:3])
                to_words = ' '.join(to_feature.split()[:3])
                search_from = f"%{from_words}%"
                search_to = f"%{to_words}%"
                print(f"🔍 Searching for: FROM='{search_from}' TO='{search_to}'")
                
                cursor.execute("""
                    SELECT id, title FROM planning_cards
                    WHERE user_id = ? AND LOWER(title) LIKE ?
                    ORDER BY updated_at DESC LIMIT 1
                """, (user_id, search_from))
                from_card = cursor.fetchone()
                print(f"🔍 Found FROM card: {from_card}")
                
                cursor.execute("""
                    SELECT id, title FROM planning_cards
                    WHERE user_id = ? AND LOWER(title) LIKE ?
                    ORDER BY updated_at DESC LIMIT 1
                """, (user_id, search_to))
                to_card = cursor.fetchone()
                print(f"🔍 Found TO card: {to_card}")
                
                if from_card and to_card and from_card[0] != to_card[0]:
                    # Create relationship
                    try:
                        cursor.execute("""
                            INSERT OR IGNORE INTO card_relationships 
                            (from_card_id, to_card_id, relationship_type)
                            VALUES (?, ?, ?)
                        """, (from_card[0], to_card[0], rel_type))
                        conn.commit()
                        relationships.append({
                            'from': from_card[0],
                            'to': to_card[0],
                            'type': rel_type
                        })
                    except:
                        pass
                
                conn.close()
        
        return relationships

# Global instance
conversation_parser = ConversationParser()
