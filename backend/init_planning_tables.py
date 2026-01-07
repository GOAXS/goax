import sqlite3
from datetime import datetime

def init_planning_tables():
    """Initialize enhanced planning board tables"""
    
    conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
    cursor = conn.cursor()
    
    print("Creating enhanced planning board tables...")
    
    # Planning Cards
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS planning_cards (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL DEFAULT 1,
            title TEXT NOT NULL,
            description TEXT,
            status TEXT DEFAULT 'todo',
            type TEXT DEFAULT 'feature',
            progress INTEGER DEFAULT 0,
            assignees TEXT,
            position_x INTEGER DEFAULT 0,
            position_y INTEGER DEFAULT 0,
            column_order INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    print("✓ Created planning_cards table")
    
    # Card Messages (conversation history)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS card_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            card_id INTEGER NOT NULL,
            role TEXT NOT NULL,
            content TEXT NOT NULL,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (card_id) REFERENCES planning_cards(id) ON DELETE CASCADE
        )
    """)
    print("✓ Created card_messages table")
    
    # Finalized Decisions
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS card_decisions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            card_id INTEGER NOT NULL,
            question TEXT,
            decision_text TEXT NOT NULL,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (card_id) REFERENCES planning_cards(id) ON DELETE CASCADE
        )
    """)
    print("✓ Created card_decisions table")
    
    # Comments
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS card_comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            card_id INTEGER NOT NULL,
            user_id INTEGER NOT NULL DEFAULT 1,
            comment TEXT NOT NULL,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (card_id) REFERENCES planning_cards(id) ON DELETE CASCADE
        )
    """)
    print("✓ Created card_comments table")
    
    # Indexes
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_cards_user ON planning_cards(user_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_cards_status ON planning_cards(status)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_messages_card ON card_messages(card_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_decisions_card ON card_decisions(card_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_comments_card ON card_comments(card_id)")
    print("✓ Created indexes")
    
    # Insert sample card
    cursor.execute("""
        INSERT INTO planning_cards (title, description, status, type, progress, assignees)
        VALUES ('Sample Feature', 'This is a sample card', 'todo', 'feature', 0, 'GOAX')
    """)
    print("✓ Added sample card")
    
    conn.commit()
    conn.close()
    
    print("\n✅ All enhanced planning tables created successfully!")

if __name__ == "__main__":
    init_planning_tables()
