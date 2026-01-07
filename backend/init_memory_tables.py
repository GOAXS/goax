import sqlite3
from datetime import datetime

def init_memory_tables():
    """Initialize all tables for Memory Manager system"""
    
    conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
    cursor = conn.cursor()
    
    print("Creating memory management tables...")
    
    # Table 1: project_context - Current working context
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS project_context (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL DEFAULT 1,
            project_id TEXT NOT NULL,
            current_task TEXT,
            task_description TEXT,
            modified_files TEXT,
            next_steps TEXT,
            blockers TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, project_id)
        )
    """)
    print("✓ Created project_context table")
    
    # Table 2: project_knowledge - Static project info
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS project_knowledge (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL DEFAULT 1,
            project_id TEXT NOT NULL,
            category TEXT NOT NULL,
            key TEXT NOT NULL,
            value TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, project_id, category, key)
        )
    """)
    print("✓ Created project_knowledge table")
    
    # Table 3: decisions_log - Decision history
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS decisions_log (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL DEFAULT 1,
            project_id TEXT NOT NULL,
            decision_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            question TEXT NOT NULL,
            decision TEXT NOT NULL,
            reasoning TEXT,
            alternatives_considered TEXT,
            impact TEXT,
            tags TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    print("✓ Created decisions_log table")
    
    # Table 4: requirements - Project requirements
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS requirements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL DEFAULT 1,
            project_id TEXT NOT NULL,
            type TEXT NOT NULL,
            category TEXT,
            requirement_text TEXT NOT NULL,
            priority TEXT DEFAULT 'medium',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    print("✓ Created requirements table")
    
    # Table 5: task_history - All tasks
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS task_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL DEFAULT 1,
            project_id TEXT NOT NULL,
            task_name TEXT NOT NULL,
            description TEXT,
            status TEXT DEFAULT 'active',
            modified_files TEXT,
            total_time_spent INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            completed_at TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    print("✓ Created task_history table")
    
    # Table 6: chat_topics - For tagging and search
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS chat_topics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL DEFAULT 1,
            project_id TEXT,
            message_id INTEGER,
            topic TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    print("✓ Created chat_topics table")
    
    # Create indexes for fast queries
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_context_user_project ON project_context(user_id, project_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_knowledge_user_project ON project_knowledge(user_id, project_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_decisions_user_project ON decisions_log(user_id, project_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_requirements_user_project ON requirements(user_id, project_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_tasks_user_project ON task_history(user_id, project_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_topics_project ON chat_topics(project_id, topic)")
    print("✓ Created indexes for performance")
    
    # Insert sample data for testing (optional)
    cursor.execute("""
        INSERT OR IGNORE INTO project_knowledge (user_id, project_id, category, key, value)
        VALUES (1, 'goax-brain', 'cloud', 'provider', 'GCP')
    """)
    
    cursor.execute("""
        INSERT OR IGNORE INTO project_knowledge (user_id, project_id, category, key, value)
        VALUES (1, 'goax-brain', 'cloud', 'server_ip', '35.212.62.247')
    """)
    
    print("✓ Added sample project knowledge")
    
    conn.commit()
    conn.close()
    
    print("\n✅ All memory tables created successfully!")
    print("Database location: /home/appdev/claudebuild/backend/database.db")

if __name__ == "__main__":
    init_memory_tables()
