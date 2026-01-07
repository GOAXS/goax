import sqlite3
from datetime import datetime, timedelta
import json
import os
from anthropic import Anthropic
from dotenv import load_dotenv

# Load .env file
load_dotenv('/home/appdev/claudebuild/backend/.env')

class AutoCompression:
    """Automatically compress chat history into hierarchical summaries"""
    
    def __init__(self, db_path='/home/appdev/claudebuild/backend/database.db'):
        self.db_path = db_path
        api_key = os.getenv("ANTHROPIC_API_KEY")
        if not api_key:
            raise ValueError("ANTHROPIC_API_KEY not found in environment")
        self.client = Anthropic(api_key=api_key)
    
    def compress_hourly(self):
        """Compress last hour's messages into hourly summary"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        # Get messages from last hour that aren't archived yet
        hour_ago = datetime.now() - timedelta(hours=1)
        
        cursor.execute("""
            SELECT id, timestamp, role, content, tags, planning_card_id
            FROM chat_messages
            WHERE timestamp >= ?
            AND archived = 0
            ORDER BY timestamp ASC
        """, (hour_ago,))
        
        messages = cursor.fetchall()
        
        if not messages or len(messages) < 3:
            conn.close()
            print(f"⏭️  Skipping hourly compression - only {len(messages)} messages")
            return
        
        # Format messages for Claude
        chat_text = self._format_messages_for_summary(messages)
        
        # Ask Claude to compress
        summary_data = self._generate_hourly_summary(chat_text)
        
        if not summary_data:
            conn.close()
            return
        
        # Save summary
        hour_start = messages[0]['timestamp']
        hour_end = messages[-1]['timestamp']
        
        cursor.execute("""
            INSERT INTO hourly_summaries 
            (hour_start, hour_end, summary, key_decisions, tasks_created, 
             tasks_completed, code_changes, important_facts, message_count)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            hour_start, hour_end,
            summary_data['summary'],
            json.dumps(summary_data.get('decisions', [])),
            json.dumps(summary_data.get('tasks_created', [])),
            json.dumps(summary_data.get('tasks_completed', [])),
            json.dumps(summary_data.get('code_changes', [])),
            json.dumps(summary_data.get('facts', [])),
            len(messages)
        ))
        
        hourly_id = cursor.lastrowid
        
        # Mark messages as archived and link to summary
        message_ids = [msg['id'] for msg in messages]
        cursor.execute(f"""
            UPDATE chat_messages
            SET archived = 1, hour_summary_id = ?
            WHERE id IN ({','.join('?' * len(message_ids))})
        """, [hourly_id] + message_ids)
        
        conn.commit()
        conn.close()
        
        print(f"✅ Compressed {len(messages)} messages into hourly summary #{hourly_id}")
        return hourly_id
    
    def compress_daily(self):
        """Compress last day's hourly summaries into daily summary"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        yesterday = (datetime.now() - timedelta(days=1)).date()
        
        cursor.execute("""
            SELECT id, hour_start, hour_end, summary, key_decisions, 
                   tasks_created, tasks_completed, code_changes, message_count
            FROM hourly_summaries
            WHERE DATE(hour_start) = ?
            AND archived = 0
            ORDER BY hour_start ASC
        """, (yesterday,))
        
        hourly_summaries = cursor.fetchall()
        
        if not hourly_summaries:
            conn.close()
            print(f"⏭️  No hourly summaries for {yesterday}")
            return
        
        combined_text = self._format_hourly_for_daily(hourly_summaries)
        daily_data = self._generate_daily_summary(combined_text, yesterday)
        
        if not daily_data:
            conn.close()
            return
        
        total_hours = len(hourly_summaries)
        
        cursor.execute("""
            INSERT INTO daily_summaries
            (date, summary, accomplishments, decisions, features_worked, 
             hours_worked, message_count)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            yesterday,
            daily_data['summary'],
            json.dumps(daily_data.get('accomplishments', [])),
            json.dumps(daily_data.get('decisions', [])),
            json.dumps(daily_data.get('features', [])),
            total_hours,
            sum(h['message_count'] for h in hourly_summaries if h['message_count'])
        ))
        
        daily_id = cursor.lastrowid
        
        hourly_ids = [h['id'] for h in hourly_summaries]
        cursor.execute(f"""
            UPDATE hourly_summaries
            SET archived = 1, daily_summary_id = ?
            WHERE id IN ({','.join('?' * len(hourly_ids))})
        """, [daily_id] + hourly_ids)
        
        conn.commit()
        conn.close()
        
        print(f"✅ Compressed {len(hourly_summaries)} hourly summaries into daily summary #{daily_id}")
        return daily_id
    
    def compress_weekly(self):
        """Compress last week's daily summaries into weekly summary"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        
        week_end = (datetime.now() - timedelta(days=7)).date()
        week_start = week_end - timedelta(days=6)
        
        cursor.execute("""
            SELECT id, date, summary, accomplishments, decisions, hours_worked
            FROM daily_summaries
            WHERE date BETWEEN ? AND ?
            AND archived = 0
            ORDER BY date ASC
        """, (week_start, week_end))
        
        daily_summaries = cursor.fetchall()
        
        if not daily_summaries:
            conn.close()
            print(f"⏭️  No daily summaries for week {week_start} to {week_end}")
            return
        
        combined_text = self._format_daily_for_weekly(daily_summaries)
        weekly_data = self._generate_weekly_summary(combined_text, week_start, week_end)
        
        if not weekly_data:
            conn.close()
            return
        
        total_hours = sum(d['hours_worked'] or 0 for d in daily_summaries)
        
        cursor.execute("""
            INSERT INTO weekly_summaries
            (week_start, week_end, summary, milestones, features_completed, 
             major_decisions, hours_worked)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            week_start, week_end,
            weekly_data['summary'],
            json.dumps(weekly_data.get('milestones', [])),
            json.dumps(weekly_data.get('features', [])),
            json.dumps(weekly_data.get('decisions', [])),
            total_hours
        ))
        
        weekly_id = cursor.lastrowid
        
        daily_ids = [d['id'] for d in daily_summaries]
        cursor.execute(f"""
            UPDATE daily_summaries
            SET archived = 1, weekly_summary_id = ?
            WHERE id IN ({','.join('?' * len(daily_ids))})
        """, [weekly_id] + daily_ids)
        
        conn.commit()
        conn.close()
        
        print(f"✅ Compressed {len(daily_summaries)} daily summaries into weekly summary #{weekly_id}")
        return weekly_id
    
    def _format_messages_for_summary(self, messages):
        formatted = []
        for msg in messages:
            role = msg['role'].upper()
            content = msg['content']
            timestamp = msg['timestamp']
            formatted.append(f"[{timestamp}] {role}: {content}")
        return "\n".join(formatted)
    
    def _format_hourly_for_daily(self, hourly_summaries):
        formatted = []
        for h in hourly_summaries:
            time_range = f"{h['hour_start']} - {h['hour_end']}"
            formatted.append(f"\n{time_range}:")
            formatted.append(h['summary'])
        return "\n".join(formatted)
    
    def _format_daily_for_weekly(self, daily_summaries):
        formatted = []
        for d in daily_summaries:
            formatted.append(f"\n{d['date']}:")
            formatted.append(d['summary'])
        return "\n".join(formatted)
    
    def _generate_hourly_summary(self, chat_text):
        try:
            message = self.client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=1000,
                messages=[{
                    "role": "user",
                    "content": f"""Compress this hour of development work into a structured summary.

Format as JSON:
{{
  "summary": "Brief narrative summary (200 words max)",
  "decisions": ["Decision 1", "Decision 2"],
  "tasks_created": ["New task 1", "New task 2"],
  "tasks_completed": ["Completed task 1"],
  "code_changes": ["Modified file.py", "Added feature X"],
  "facts": ["Important fact to remember"]
}}

CHAT HISTORY:
{chat_text}"""
                }]
            )
            
            response_text = message.content[0].text
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0]
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0]
            
            return json.loads(response_text.strip())
            
        except Exception as e:
            print(f"❌ Error generating hourly summary: {e}")
            return None
    
    def _generate_daily_summary(self, combined_text, date):
        try:
            message = self.client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=1500,
                messages=[{
                    "role": "user",
                    "content": f"""Compress this day's work into a structured summary for {date}.

Format as JSON:
{{
  "summary": "Narrative summary (500 words max)",
  "accomplishments": ["Major accomplishment 1", "Accomplishment 2"],
  "decisions": ["Key decision 1", "Decision 2"],
  "features": ["Feature worked on 1", "Feature 2"]
}}

HOURLY SUMMARIES:
{combined_text}"""
                }]
            )
            
            response_text = message.content[0].text
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0]
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0]
            
            return json.loads(response_text.strip())
            
        except Exception as e:
            print(f"❌ Error generating daily summary: {e}")
            return None
    
    def _generate_weekly_summary(self, combined_text, week_start, week_end):
        try:
            message = self.client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=2000,
                messages=[{
                    "role": "user",
                    "content": f"""Compress this week's work into a structured summary ({week_start} to {week_end}).

Format as JSON:
{{
  "summary": "Narrative summary (1000 words max)",
  "milestones": ["Major milestone 1", "Milestone 2"],
  "features": ["Feature completed 1", "Feature 2"],
  "decisions": ["Important decision 1", "Decision 2"]
}}

DAILY SUMMARIES:
{combined_text}"""
                }]
            )
            
            response_text = message.content[0].text
            if "```json" in response_text:
                response_text = response_text.split("```json")[1].split("```")[0]
            elif "```" in response_text:
                response_text = response_text.split("```")[1].split("```")[0]
            
            return json.loads(response_text.strip())
            
        except Exception as e:
            print(f"❌ Error generating weekly summary: {e}")
            return None
