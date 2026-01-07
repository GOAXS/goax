import sqlite3
from datetime import datetime

def init_archive_system():
    """Initialize hierarchical memory archive system for smart chat context"""
    
    conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
    cursor = conn.cursor()
    
    print("Creating Smart Memory Archive System...")
    
    # ===== LIVE CHAT LAYER =====
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chat_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id TEXT NOT NULL DEFAULT 'goax-brain',
            user_id INTEGER NOT NULL DEFAULT 1,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            tags TEXT,
            planning_card_id INTEGER,
            archived BOOLEAN DEFAULT 0,
            hour_summary_id INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    print("✓ Created chat_messages table (live chat)")
    
    # ===== HOURLY SUMMARIES LAYER =====
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS hourly_summaries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id TEXT NOT NULL DEFAULT 'goax-brain',
            user_id INTEGER NOT NULL DEFAULT 1,
            hour_start DATETIME NOT NULL,
            hour_end DATETIME NOT NULL,
            summary TEXT NOT NULL,
            key_decisions TEXT,
            tasks_created TEXT,
            tasks_completed TEXT,
            code_changes TEXT,
            important_facts TEXT,
            message_count INTEGER DEFAULT 0,
            archived BOOLEAN DEFAULT 0,
            daily_summary_id INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    print("✓ Created hourly_summaries table")
    
    # ===== DAILY SUMMARIES LAYER =====
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS daily_summaries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id TEXT NOT NULL DEFAULT 'goax-brain',
            user_id INTEGER NOT NULL DEFAULT 1,
            date DATE NOT NULL,
            summary TEXT NOT NULL,
            accomplishments TEXT,
            decisions TEXT,
            features_worked TEXT,
            hours_worked REAL,
            message_count INTEGER DEFAULT 0,
            archived BOOLEAN DEFAULT 0,
            weekly_summary_id INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    print("✓ Created daily_summaries table")
    
    # ===== WEEKLY SUMMARIES LAYER =====
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS weekly_summaries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id TEXT NOT NULL DEFAULT 'goax-brain',
            user_id INTEGER NOT NULL DEFAULT 1,
            week_start DATE NOT NULL,
            week_end DATE NOT NULL,
            summary TEXT NOT NULL,
            milestones TEXT,
            features_completed TEXT,
            major_decisions TEXT,
            hours_worked REAL,
            archived BOOLEAN DEFAULT 0,
            monthly_summary_id INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    print("✓ Created weekly_summaries table")
    
    # ===== MONTHLY SUMMARIES LAYER =====
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS monthly_summaries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id TEXT NOT NULL DEFAULT 'goax-brain',
            user_id INTEGER NOT NULL DEFAULT 1,
            month DATE NOT NULL,
            summary TEXT NOT NULL,
            major_milestones TEXT,
            features_delivered TEXT,
            key_decisions TEXT,
            total_hours REAL,
            archived BOOLEAN DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    print("✓ Created monthly_summaries table")
    
    # ===== PROJECT ARCHIVE =====
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS project_archives (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id TEXT NOT NULL DEFAULT 'goax-brain',
            user_id INTEGER NOT NULL DEFAULT 1,
            archived_date DATETIME DEFAULT CURRENT_TIMESTAMP,
            complete_timeline TEXT,
            total_messages INTEGER DEFAULT 0,
            total_hours REAL DEFAULT 0,
            status TEXT DEFAULT 'active',
            export_path TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    print("✓ Created project_archives table")
    
    # ===== MEMORY INDEX =====
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS memory_index (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            project_id TEXT NOT NULL DEFAULT 'goax-brain',
            user_id INTEGER NOT NULL DEFAULT 1,
            content TEXT NOT NULL,
            type TEXT NOT NULL,
            source_level TEXT NOT NULL,
            source_id INTEGER NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            keywords TEXT,
            planning_card_id INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    print("✓ Created memory_index table")
    
    # CREATE INDEXES
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_messages_project ON chat_messages(project_id, timestamp DESC)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_hourly_project ON hourly_summaries(project_id, hour_start DESC)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_daily_project ON daily_summaries(project_id, date DESC)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_weekly_project ON weekly_summaries(project_id, week_start DESC)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_memory_project ON memory_index(project_id, type)")
    
    print("✓ Created all indexes")
    
    conn.commit()
    conn.close()
    
    print("\n✅ Smart Memory Archive System created successfully!")

if __name__ == "__main__":
    init_archive_system()
