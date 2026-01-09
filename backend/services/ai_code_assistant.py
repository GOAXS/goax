"""
AI Code Assistant - Context-Aware
Reads user's actual project files and provides intelligent assistance
"""

import os
import json
import re
from datetime import datetime
from typing import Dict, List, Optional
import sqlite3

class AICodeAssistant:
    """
    Context-aware AI assistant that:
    - Reads and understands the user's actual project
    - Provides specific code suggestions
    - Can modify files intelligently
    - Answers questions about the codebase
    """
    
    # File patterns to include/exclude
    INCLUDE_PATTERNS = [
        '.py', '.js', '.jsx', '.ts', '.tsx', '.vue', '.svelte',
        '.html', '.css', '.scss', '.less',
        '.json', '.yaml', '.yml', '.toml',
        '.md', '.txt', '.env.example',
        '.sql', '.graphql'
    ]
    
    EXCLUDE_DIRS = [
        'node_modules', '.git', '__pycache__', 'venv', 'env',
        '.next', 'dist', 'build', '.cache', 'coverage'
    ]
    
    MAX_FILE_SIZE = 100 * 1024  # 100KB max per file
    MAX_CONTEXT_FILES = 50  # Max files to include in context
    
    def __init__(self):
        self.db_path = "/home/appdev/claudebuild/backend/database.db"
        self._init_db()
    
    def _init_db(self):
        """Initialize conversation tables"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # AI conversations
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS ai_conversations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                project_id INTEGER,
                title TEXT,
                context_summary TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Conversation messages
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS ai_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                conversation_id INTEGER NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                file_references TEXT,
                code_changes TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (conversation_id) REFERENCES ai_conversations(id)
            )
        ''')
        
        # Code suggestions
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS code_suggestions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                project_id INTEGER NOT NULL,
                file_path TEXT NOT NULL,
                suggestion_type TEXT NOT NULL,
                original_code TEXT,
                suggested_code TEXT,
                explanation TEXT,
                status TEXT DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def analyze_project_context(self, project_path: str) -> Dict:
        """Analyze project and build context"""
        context = {
            "project_path": project_path,
            "structure": {},
            "files": [],
            "tech_stack": [],
            "entry_points": [],
            "dependencies": {},
            "summary": ""
        }
        
        if not os.path.exists(project_path):
            return {"error": "Project path not found"}
        
        # Walk project directory
        file_count = 0
        for root, dirs, files in os.walk(project_path):
            # Skip excluded directories
            dirs[:] = [d for d in dirs if d not in self.EXCLUDE_DIRS]
            
            rel_root = os.path.relpath(root, project_path)
            
            for f in files:
                if file_count >= self.MAX_CONTEXT_FILES:
                    break
                
                # Check file extension
                if not any(f.endswith(ext) for ext in self.INCLUDE_PATTERNS):
                    continue
                
                filepath = os.path.join(root, f)
                rel_path = os.path.relpath(filepath, project_path)
                
                # Check file size
                try:
                    size = os.path.getsize(filepath)
                    if size > self.MAX_FILE_SIZE:
                        continue
                    
                    with open(filepath, 'r', encoding='utf-8', errors='ignore') as file:
                        content = file.read()
                    
                    context['files'].append({
                        "path": rel_path,
                        "size": size,
                        "lines": content.count('\n') + 1,
                        "type": self._get_file_type(f)
                    })
                    
                    file_count += 1
                    
                    # Detect tech stack
                    self._detect_tech_from_file(f, content, context)
                    
                except:
                    pass
        
        # Analyze dependencies
        context['dependencies'] = self._analyze_dependencies(project_path)
        
        # Detect entry points
        context['entry_points'] = self._detect_entry_points(project_path, context)
        
        # Generate summary
        context['summary'] = self._generate_context_summary(context)
        
        return context
    
    def _get_file_type(self, filename: str) -> str:
        """Determine file type"""
        ext_map = {
            '.py': 'python',
            '.js': 'javascript',
            '.jsx': 'react',
            '.ts': 'typescript',
            '.tsx': 'react-typescript',
            '.vue': 'vue',
            '.svelte': 'svelte',
            '.html': 'html',
            '.css': 'css',
            '.scss': 'scss',
            '.json': 'json',
            '.yaml': 'yaml',
            '.yml': 'yaml',
            '.md': 'markdown',
            '.sql': 'sql'
        }
        
        for ext, file_type in ext_map.items():
            if filename.endswith(ext):
                return file_type
        return 'text'
    
    def _detect_tech_from_file(self, filename: str, content: str, context: Dict):
        """Detect technologies from file content"""
        tech_patterns = {
            'react': [r'import.*from [\'"]react[\'"]', r'React\.'],
            'vue': [r'import.*from [\'"]vue[\'"]', r'<template>'],
            'angular': [r'@angular/', r'@Component'],
            'nextjs': [r'from [\'"]next/', r'getServerSideProps'],
            'express': [r'require\([\'"]express[\'"]\)', r'from [\'"]express[\'"]'],
            'fastapi': [r'from fastapi import', r'FastAPI\(\)'],
            'django': [r'from django', r'django\.'],
            'flask': [r'from flask import', r'Flask\(__name__\)'],
            'tailwind': [r'tailwindcss', r'@tailwind'],
            'prisma': [r'@prisma/client', r'PrismaClient'],
            'mongodb': [r'mongoose', r'mongodb'],
            'postgresql': [r'psycopg2', r'pg'],
            'redis': [r'redis', r'Redis\(\)'],
            'docker': [r'^FROM ', r'docker-compose'],
            'typescript': [r': string', r': number', r'interface ']
        }
        
        for tech, patterns in tech_patterns.items():
            if tech not in context['tech_stack']:
                for pattern in patterns:
                    if re.search(pattern, content, re.IGNORECASE):
                        context['tech_stack'].append(tech)
                        break
    
    def _analyze_dependencies(self, project_path: str) -> Dict:
        """Analyze project dependencies"""
        deps = {"npm": [], "pip": [], "other": []}
        
        # package.json
        pkg_path = os.path.join(project_path, 'package.json')
        if os.path.exists(pkg_path):
            try:
                with open(pkg_path) as f:
                    pkg = json.load(f)
                deps['npm'] = list(pkg.get('dependencies', {}).keys())[:20]
            except:
                pass
        
        # requirements.txt
        req_path = os.path.join(project_path, 'requirements.txt')
        if os.path.exists(req_path):
            try:
                with open(req_path) as f:
                    deps['pip'] = [line.split('==')[0].strip() 
                                  for line in f.readlines() 
                                  if line.strip() and not line.startswith('#')][:20]
            except:
                pass
        
        return deps
    
    def _detect_entry_points(self, project_path: str, context: Dict) -> List[str]:
        """Detect main entry points"""
        entry_points = []
        
        common_entries = [
            'index.js', 'index.ts', 'main.js', 'main.ts', 'app.js', 'app.ts',
            'index.py', 'main.py', 'app.py', 'manage.py',
            'index.html', 'App.jsx', 'App.tsx'
        ]
        
        for f in context.get('files', []):
            if os.path.basename(f['path']) in common_entries:
                entry_points.append(f['path'])
        
        return entry_points
    
    def _generate_context_summary(self, context: Dict) -> str:
        """Generate human-readable context summary"""
        file_count = len(context.get('files', []))
        tech = ', '.join(context.get('tech_stack', [])) or 'Unknown'
        
        return f"""Project with {file_count} source files using {tech}. 
Entry points: {', '.join(context.get('entry_points', ['Not detected']))}"""
    
    def get_file_content(self, project_path: str, file_path: str) -> Dict:
        """Get content of a specific file"""
        full_path = os.path.join(project_path, file_path)
        
        if not os.path.exists(full_path):
            return {"error": "File not found"}
        
        try:
            with open(full_path, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()
            
            return {
                "path": file_path,
                "content": content,
                "lines": content.count('\n') + 1,
                "type": self._get_file_type(file_path)
            }
        except Exception as e:
            return {"error": str(e)}
    
    def search_in_project(self, project_path: str, query: str, 
                         file_pattern: str = None) -> List[Dict]:
        """Search for text in project files"""
        results = []
        
        for root, dirs, files in os.walk(project_path):
            dirs[:] = [d for d in dirs if d not in self.EXCLUDE_DIRS]
            
            for f in files:
                if file_pattern and not f.endswith(file_pattern):
                    continue
                
                if not any(f.endswith(ext) for ext in self.INCLUDE_PATTERNS):
                    continue
                
                filepath = os.path.join(root, f)
                rel_path = os.path.relpath(filepath, project_path)
                
                try:
                    with open(filepath, 'r', encoding='utf-8', errors='ignore') as file:
                        lines = file.readlines()
                    
                    for i, line in enumerate(lines):
                        if query.lower() in line.lower():
                            results.append({
                                "file": rel_path,
                                "line": i + 1,
                                "content": line.strip()[:200],
                                "context": self._get_line_context(lines, i)
                            })
                            
                            if len(results) >= 50:
                                return results
                except:
                    pass
        
        return results
    
    def _get_line_context(self, lines: List[str], index: int, context_lines: int = 2) -> str:
        """Get surrounding lines for context"""
        start = max(0, index - context_lines)
        end = min(len(lines), index + context_lines + 1)
        return ''.join(lines[start:end])
    
    def suggest_fix(self, project_path: str, file_path: str, 
                   issue_description: str) -> Dict:
        """Suggest a fix for an issue"""
        file_content = self.get_file_content(project_path, file_path)
        
        if 'error' in file_content:
            return file_content
        
        # Analyze the issue and generate suggestion
        suggestion = {
            "file": file_path,
            "issue": issue_description,
            "original_code": None,
            "suggested_code": None,
            "explanation": "",
            "confidence": "medium"
        }
        
        content = file_content['content']
        
        # Common issue patterns and fixes
        if 'undefined' in issue_description.lower():
            suggestion['explanation'] = "Check for null/undefined values before accessing properties"
            suggestion['suggested_code'] = "// Add null check:\nif (variable) {\n  // your code\n}"
        
        elif 'import' in issue_description.lower():
            suggestion['explanation'] = "Verify the import path and module name"
            suggestion['suggested_code'] = "// Check import syntax:\nimport { Component } from './path'"
        
        elif 'async' in issue_description.lower() or 'await' in issue_description.lower():
            suggestion['explanation'] = "Ensure async/await is properly used"
            suggestion['suggested_code'] = "// Wrap in async function:\nasync function example() {\n  const result = await somePromise();\n}"
        
        return suggestion
    
    def generate_code(self, project_path: str, request: str, 
                     target_file: str = None) -> Dict:
        """Generate code based on project context"""
        # Analyze project context
        context = self.analyze_project_context(project_path)
        
        result = {
            "request": request,
            "generated_code": "",
            "target_file": target_file,
            "explanation": "",
            "tech_stack": context.get('tech_stack', [])
        }
        
        # Determine what to generate based on request
        request_lower = request.lower()
        
        if 'component' in request_lower:
            result['generated_code'] = self._generate_component(request, context)
            result['target_file'] = target_file or 'src/components/NewComponent.jsx'
        
        elif 'api' in request_lower or 'endpoint' in request_lower:
            result['generated_code'] = self._generate_api_endpoint(request, context)
            result['target_file'] = target_file or 'src/api/endpoint.js'
        
        elif 'hook' in request_lower:
            result['generated_code'] = self._generate_hook(request, context)
            result['target_file'] = target_file or 'src/hooks/useNew.js'
        
        elif 'test' in request_lower:
            result['generated_code'] = self._generate_test(request, context)
            result['target_file'] = target_file or 'tests/test_new.js'
        
        elif 'form' in request_lower:
            result['generated_code'] = self._generate_form(request, context)
            result['target_file'] = target_file or 'src/components/Form.jsx'
        
        else:
            result['generated_code'] = f"// Generated code for: {request}\n// TODO: Implement"
            result['explanation'] = "Generic code template - customize as needed"
        
        return result
    
    def _generate_component(self, request: str, context: Dict) -> str:
        """Generate React component"""
        if 'typescript' in context.get('tech_stack', []):
            return '''import React from 'react';

interface Props {
  // Define props here
}

const NewComponent: React.FC<Props> = ({}) => {
  return (
    <div className="new-component">
      {/* Component content */}
    </div>
  );
};

export default NewComponent;
'''
        else:
            return '''import React from 'react';

export default function NewComponent({ }) {
  return (
    <div className="new-component">
      {/* Component content */}
    </div>
  );
}
'''
    
    def _generate_api_endpoint(self, request: str, context: Dict) -> str:
        """Generate API endpoint"""
        if 'fastapi' in context.get('tech_stack', []):
            return '''from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()

class RequestModel(BaseModel):
    # Define request fields
    pass

class ResponseModel(BaseModel):
    # Define response fields
    pass

@router.post("/endpoint", response_model=ResponseModel)
async def endpoint(data: RequestModel):
    """
    Endpoint description
    """
    try:
        # Implementation
        return {"status": "success"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
'''
        elif 'express' in context.get('tech_stack', []):
            return '''const express = require('express');
const router = express.Router();

router.post('/endpoint', async (req, res) => {
  try {
    const { } = req.body;
    
    // Implementation
    
    res.json({ status: 'success' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
'''
        else:
            return '''// API Endpoint
export async function handler(req, res) {
  if (req.method === 'POST') {
    try {
      // Implementation
      return res.status(200).json({ status: 'success' });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
  return res.status(405).json({ error: 'Method not allowed' });
}
'''
    
    def _generate_hook(self, request: str, context: Dict) -> str:
        """Generate React hook"""
        return '''import { useState, useEffect } from 'react';

export function useCustomHook(initialValue) {
  const [value, setValue] = useState(initialValue);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Effect logic
  }, []);

  const update = async (newValue) => {
    setLoading(true);
    try {
      // Update logic
      setValue(newValue);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  return { value, loading, error, update };
}
'''
    
    def _generate_test(self, request: str, context: Dict) -> str:
        """Generate test file"""
        if 'python' in [f.get('type') for f in context.get('files', [])]:
            return '''import pytest

def test_example():
    """Test description"""
    # Arrange
    expected = True
    
    # Act
    result = True  # Call your function
    
    # Assert
    assert result == expected

def test_another_example():
    """Another test"""
    pass
'''
        else:
            return '''import { describe, it, expect } from 'vitest';

describe('Component/Function Name', () => {
  it('should do something', () => {
    // Arrange
    const expected = true;
    
    // Act
    const result = true; // Call your function
    
    // Assert
    expect(result).toBe(expected);
  });

  it('should handle edge case', () => {
    // Test edge case
  });
});
'''
    
    def _generate_form(self, request: str, context: Dict) -> str:
        """Generate form component"""
        return '''import React, { useState } from 'react';

export default function ContactForm({ onSubmit }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      await onSubmit(formData);
      setFormData({ name: '', email: '', message: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="text-red-500">{error}</div>}
      
      <div>
        <label htmlFor="name" className="block text-sm font-medium">Name</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          className="mt-1 block w-full rounded border p-2"
        />
      </div>
      
      <div>
        <label htmlFor="email" className="block text-sm font-medium">Email</label>
        <input
          type="email"
          id="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          className="mt-1 block w-full rounded border p-2"
        />
      </div>
      
      <div>
        <label htmlFor="message" className="block text-sm font-medium">Message</label>
        <textarea
          id="message"
          name="message"
          value={formData.message}
          onChange={handleChange}
          required
          rows={4}
          className="mt-1 block w-full rounded border p-2"
        />
      </div>
      
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  );
}
'''
    
    def start_conversation(self, user_id: int, project_id: int = None) -> Dict:
        """Start a new AI conversation"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO ai_conversations (user_id, project_id, title)
            VALUES (?, ?, 'New Conversation')
        ''', (user_id, project_id))
        
        conversation_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        return {"conversation_id": conversation_id}
    
    def add_message(self, conversation_id: int, role: str, content: str,
                   file_references: List[str] = None) -> Dict:
        """Add message to conversation"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO ai_messages (conversation_id, role, content, file_references)
            VALUES (?, ?, ?, ?)
        ''', (conversation_id, role, content, json.dumps(file_references or [])))
        
        message_id = cursor.lastrowid
        
        # Update conversation timestamp
        cursor.execute('''
            UPDATE ai_conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?
        ''', (conversation_id,))
        
        conn.commit()
        conn.close()
        
        return {"message_id": message_id}
    
    def get_conversation(self, conversation_id: int) -> Dict:
        """Get conversation with all messages"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute(
            "SELECT * FROM ai_conversations WHERE id = ?",
            (conversation_id,)
        )
        conv_row = cursor.fetchone()
        
        if not conv_row:
            conn.close()
            return {"error": "Conversation not found"}
        
        cursor.execute(
            "SELECT * FROM ai_messages WHERE conversation_id = ? ORDER BY created_at",
            (conversation_id,)
        )
        
        messages = []
        for row in cursor.fetchall():
            messages.append({
                "id": row[0],
                "role": row[2],
                "content": row[3],
                "file_references": json.loads(row[4] or '[]'),
                "created_at": row[6]
            })
        
        conn.close()
        
        return {
            "id": conv_row[0],
            "project_id": conv_row[2],
            "title": conv_row[3],
            "messages": messages
        }


# Singleton
ai_code_assistant = AICodeAssistant()
