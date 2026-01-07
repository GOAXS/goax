import os
from sqlalchemy import create_engine, MetaData, Table, Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.sql import text
from datetime import datetime

class DatabaseService:
    def __init__(self):
        self.db_path = "/home/appdev/claudebuild/backend/database.db"
        self.engine = create_engine(f'sqlite:///{self.db_path}')
        self.metadata = MetaData()
    
    def create_table(self, table_name: str, columns: dict):
        """
        Create a database table
        columns format: {
            "id": "INTEGER PRIMARY KEY",
            "name": "TEXT NOT NULL",
            "email": "TEXT UNIQUE"
        }
        """
        try:
            # Build column definitions
            col_defs = []
            for col_name, col_type in columns.items():
                col_defs.append(f"{col_name} {col_type}")
            
            # Create table SQL
            sql = f"CREATE TABLE IF NOT EXISTS {table_name} ({', '.join(col_defs)})"
            
            with self.engine.connect() as conn:
                conn.execute(text(sql))
                conn.commit()
            
            return {
                "status": "success",
                "table": table_name,
                "message": f"Table '{table_name}' created"
            }
        except Exception as e:
            return {"status": "error", "message": str(e)}
    
    def create_schema_from_description(self, description: str):
        """
        AI generates schema based on description
        Example: "blog with posts and comments"
        """
        # Common patterns
        schemas = {
            "blog": {
                "posts": {
                    "id": "INTEGER PRIMARY KEY AUTOINCREMENT",
                    "title": "TEXT NOT NULL",
                    "content": "TEXT",
                    "author": "TEXT",
                    "created_at": "TIMESTAMP DEFAULT CURRENT_TIMESTAMP"
                },
                "comments": {
                    "id": "INTEGER PRIMARY KEY AUTOINCREMENT",
                    "post_id": "INTEGER",
                    "content": "TEXT",
                    "author": "TEXT",
                    "created_at": "TIMESTAMP DEFAULT CURRENT_TIMESTAMP",
                    "FOREIGN KEY (post_id)": "REFERENCES posts(id)"
                }
            },
            "ecommerce": {
                "products": {
                    "id": "INTEGER PRIMARY KEY AUTOINCREMENT",
                    "name": "TEXT NOT NULL",
                    "description": "TEXT",
                    "price": "REAL",
                    "stock": "INTEGER DEFAULT 0",
                    "created_at": "TIMESTAMP DEFAULT CURRENT_TIMESTAMP"
                },
                "orders": {
                    "id": "INTEGER PRIMARY KEY AUTOINCREMENT",
                    "user_email": "TEXT",
                    "total": "REAL",
                    "status": "TEXT DEFAULT 'pending'",
                    "created_at": "TIMESTAMP DEFAULT CURRENT_TIMESTAMP"
                }
            },
            "todo": {
                "tasks": {
                    "id": "INTEGER PRIMARY KEY AUTOINCREMENT",
                    "title": "TEXT NOT NULL",
                    "description": "TEXT",
                    "completed": "INTEGER DEFAULT 0",
                    "created_at": "TIMESTAMP DEFAULT CURRENT_TIMESTAMP"
                }
            }
        }
        
        # Detect schema type
        desc_lower = description.lower()
        created_tables = []
        
        for schema_type, tables in schemas.items():
            if schema_type in desc_lower:
                for table_name, columns in tables.items():
                    result = self.create_table(table_name, columns)
                    if result["status"] == "success":
                        created_tables.append(table_name)
        
        return {
            "status": "success" if created_tables else "no_match",
            "tables": created_tables,
            "database": self.db_path
        }
    
    def get_schema(self):
        """Get all tables and their schemas"""
        try:
            with self.engine.connect() as conn:
                # Get all tables
                result = conn.execute(text("SELECT name FROM sqlite_master WHERE type='table'"))
                tables = [row[0] for row in result]
                
                schema = {}
                for table in tables:
                    # Get table info
                    result = conn.execute(text(f"PRAGMA table_info({table})"))
                    columns = [{"name": row[1], "type": row[2]} for row in result]
                    schema[table] = columns
                
                return {"status": "success", "schema": schema}
        except Exception as e:
            return {"status": "error", "message": str(e)}

database = DatabaseService()
