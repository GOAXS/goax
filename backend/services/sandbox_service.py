"""
GOAX Sandbox Service - Original Keeper
======================================
Stores original imported files (read-only forever)
Provides restore functionality as last resort
"""

import os
import shutil
import sqlite3
from datetime import datetime
from typing import Optional, Dict, List
import hashlib

DATABASE_PATH = "/home/appdev/claudebuild/backend/database.db"
ORIGINALS_BASE = "/home/appdev/workspaces/originals"

class SandboxService:
    """Manages original imports (read-only vault)"""
    
    def __init__(self):
        self._ensure_tables()
        self._ensure_originals_dir()
    
    def _ensure_originals_dir(self):
        """Ensure originals directory exists"""
        os.makedirs(ORIGINALS_BASE, exist_ok=True)
    
    def _get_connection(self):
        conn = sqlite3.connect(DATABASE_PATH)
        conn.row_factory = sqlite3.Row
        return conn
    
    def _ensure_tables(self):
        """Ensure required tables exist"""
        conn = self._get_connection()
        cursor = conn.cursor()
        
        # Table for original imports
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS original_imports (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                project_id INTEGER NOT NULL,
                project_name TEXT,
                source_type TEXT,
                source_url TEXT,
                original_path TEXT NOT NULL,
                file_count INTEGER DEFAULT 0,
                total_size INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(user_id, project_id)
            )
        """)
        
        conn.commit()
        conn.close()
    
    def store_original(self, user_id: int, project_id: int, project_name: str, 
                       source_path: str, source_type: str = None, source_url: str = None) -> Dict:
        """
        Store original import (called when user imports from Shopify/Wix/etc)
        Creates a read-only copy in the originals vault
        """
        conn = self._get_connection()
        cursor = conn.cursor()
        
        try:
            # Create user's originals folder
            user_originals = os.path.join(ORIGINALS_BASE, f"user_{user_id}")
            os.makedirs(user_originals, exist_ok=True)
            
            # Create project's original folder with timestamp
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            original_folder = os.path.join(user_originals, f"project_{project_id}_{timestamp}")
            
            # Copy files to originals vault
            if os.path.exists(source_path):
                shutil.copytree(source_path, original_folder)
                
                # Count files and size
                file_count = 0
                total_size = 0
                for root, dirs, files in os.walk(original_folder):
                    for f in files:
                        file_count += 1
                        total_size += os.path.getsize(os.path.join(root, f))
                
                # Make read-only
                for root, dirs, files in os.walk(original_folder):
                    for d in dirs:
                        os.chmod(os.path.join(root, d), 0o555)
                    for f in files:
                        os.chmod(os.path.join(root, f), 0o444)
                os.chmod(original_folder, 0o555)
            else:
                file_count = 0
                total_size = 0
            
            # Store in database
            cursor.execute("""
                INSERT OR REPLACE INTO original_imports 
                (user_id, project_id, project_name, source_type, source_url, original_path, file_count, total_size)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """, (user_id, project_id, project_name, source_type, source_url, original_folder, file_count, total_size))
            
            conn.commit()
            
            return {
                "success": True,
                "message": "Original stored in vault",
                "original_path": original_folder,
                "file_count": file_count,
                "total_size": total_size
            }
            
        except Exception as e:
            conn.rollback()
            return {"success": False, "error": str(e)}
        finally:
            conn.close()
    
    def get_originals(self, user_id: int) -> List[Dict]:
        """Get all original imports for a user"""
        conn = self._get_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT * FROM original_imports 
            WHERE user_id = ?
            ORDER BY created_at DESC
        """, (user_id,))
        
        rows = cursor.fetchall()
        conn.close()
        
        originals = []
        for row in rows:
            original = dict(row)
            # Get file list
            if os.path.exists(original['original_path']):
                original['files'] = self._get_file_tree(original['original_path'])
            else:
                original['files'] = []
            originals.append(original)
        
        return originals
    
    def _get_file_tree(self, path: str, prefix: str = "") -> List[Dict]:
        """Get file tree for display"""
        files = []
        try:
            for item in sorted(os.listdir(path)):
                full_path = os.path.join(path, item)
                rel_path = os.path.join(prefix, item) if prefix else item
                
                if os.path.isdir(full_path):
                    files.append({"path": rel_path, "type": "folder"})
                    # Recursively get contents (limit depth)
                    if prefix.count('/') < 3:
                        files.extend(self._get_file_tree(full_path, rel_path))
                else:
                    files.append({"path": rel_path, "type": "file"})
        except PermissionError:
            pass
        return files
    
    def restore_original(self, user_id: int, original_id: int) -> Dict:
        """
        Restore project from original import (LAST RESORT)
        This overwrites the current project with the original
        """
        conn = self._get_connection()
        cursor = conn.cursor()
        
        try:
            # Get original info
            cursor.execute("""
                SELECT oi.*, up.path as project_path
                FROM original_imports oi
                JOIN user_projects up ON up.id = oi.project_id AND up.user_id = oi.user_id
                WHERE oi.id = ? AND oi.user_id = ?
            """, (original_id, user_id))
            
            row = cursor.fetchone()
            if not row:
                return {"success": False, "error": "Original not found"}
            
            original = dict(row)
            original_path = original['original_path']
            project_path = original['project_path']
            
            if not os.path.exists(original_path):
                return {"success": False, "error": "Original files not found"}
            
            # Create backup of current state before restore
            backup_path = f"{project_path}_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
            if os.path.exists(project_path):
                shutil.copytree(project_path, backup_path)
                shutil.rmtree(project_path)
            
            # Copy original to project path
            shutil.copytree(original_path, project_path)
            
            # Make writable (original stays read-only)
            for root, dirs, files in os.walk(project_path):
                for d in dirs:
                    os.chmod(os.path.join(root, d), 0o755)
                for f in files:
                    os.chmod(os.path.join(root, f), 0o644)
            os.chmod(project_path, 0o755)
            
            return {
                "success": True,
                "message": "Project restored to original import",
                "backup_path": backup_path
            }
            
        except Exception as e:
            return {"success": False, "error": str(e)}
        finally:
            conn.close()
    
    def get_original_file_content(self, user_id: int, original_id: int, file_path: str) -> Dict:
        """Get content of a file from original (for viewing)"""
        conn = self._get_connection()
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT original_path FROM original_imports 
            WHERE id = ? AND user_id = ?
        """, (original_id, user_id))
        
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            return {"success": False, "error": "Original not found"}
        
        full_path = os.path.join(row['original_path'], file_path)
        
        if not os.path.exists(full_path):
            return {"success": False, "error": "File not found"}
        
        try:
            with open(full_path, 'r') as f:
                content = f.read()
            return {"success": True, "content": content, "path": file_path}
        except Exception as e:
            return {"success": False, "error": str(e)}


# Singleton instance
sandbox_service = SandboxService()
