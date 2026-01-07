import sqlite3

def init_relationships():
    conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
    cursor = conn.cursor()
    
    # Card relationships
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS card_relationships (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            from_card_id INTEGER NOT NULL,
            to_card_id INTEGER NOT NULL,
            relationship_type TEXT DEFAULT 'depends_on',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (from_card_id) REFERENCES planning_cards(id) ON DELETE CASCADE,
            FOREIGN KEY (to_card_id) REFERENCES planning_cards(id) ON DELETE CASCADE,
            UNIQUE(from_card_id, to_card_id)
        )
    """)
    
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_relationships_from ON card_relationships(from_card_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_relationships_to ON card_relationships(to_card_id)")
    
    conn.commit()
    conn.close()
    
    print("✅ Created card_relationships table")

if __name__ == "__main__":
    init_relationships()
