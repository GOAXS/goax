"""
Guardian Code Inspector - Pre-check and real-time code validation
"""
import os
import re
import json
import subprocess
from datetime import datetime
from typing import Dict, List, Optional, Tuple

class CodeInspector:
    def __init__(self):
        self.learned_mistakes_path = "/home/appdev/guardian/data/learned_mistakes.json"
        self.file_map_path = "/home/appdev/workspaces/FILE_MAP.json"
        
        # Common error patterns to catch
        self.error_patterns = [
            # JavaScript/React
            (r'fetch\(`', "Use fetch() with template literals carefully - check backticks"),
            (r'alert\(`', "Use alert() with template literals carefully"),
            (r"import.*from\s+['\"]\.(?!\.)", "Relative import might be wrong path"),
            (r'className=`', "className should use {`...`} not =`"),
            (r'onClick=\{(\w+)\(\)\}', "onClick with () calls immediately - use () => func()"),
            (r'useEffect\(\s*async', "useEffect cannot be async directly - wrap in async function"),
            (r'useState\([^)]*\)\s*$', "useState needs destructuring [value, setValue]"),
            
            # Python
            (r'print\(f["\'].*\{.*\}.*["\']', "Check f-string brackets match"),
            (r'async def.*:\s*$', "Async function needs await somewhere"),
            (r'except:', "Bare except - specify exception type"),
            
            # HTML/CSS
            (r'style=\{[^}]*;[^}]*\}', "React style should use camelCase, no semicolons"),
            (r'class=', "React uses className, not class"),
        ]
        
        # Allowed document types
        self.allowed_docs = [
            'README.md',
            'ARCHITECTURE.md', 
            'CHANGELOG.md',
            'API.md',
            '.env.example',
            'package.json',
            'requirements.txt',
            'Dockerfile',
            'docker-compose.yml',
        ]
    
    def get_pre_write_reminders(self, file_path: str, file_type: str) -> Dict:
        """Get reminders before Claude writes code"""
        reminders = {
            "learned_mistakes": self._get_relevant_mistakes(file_type),
            "file_rules": self._get_file_rules(file_path, file_type),
            "existing_patterns": self._get_existing_patterns(file_path),
        }
        return reminders
    
    def _get_relevant_mistakes(self, file_type: str) -> List[str]:
        """Get learned mistakes relevant to this file type"""
        try:
            if os.path.exists(self.learned_mistakes_path):
                with open(self.learned_mistakes_path, 'r') as f:
                    mistakes = json.load(f)
                
                relevant = []
                type_keywords = {
                    'jsx': ['react', 'jsx', 'component', 'hook', 'usestate', 'useeffect'],
                    'js': ['javascript', 'js', 'fetch', 'async', 'promise'],
                    'py': ['python', 'py', 'async', 'await', 'import'],
                    'css': ['css', 'style', 'class', 'tailwind'],
                    'html': ['html', 'dom', 'element'],
                }
                
                keywords = type_keywords.get(file_type, [])
                for mistake in mistakes.get('mistakes', []):
                    desc = mistake.get('description', '').lower()
                    if any(kw in desc for kw in keywords):
                        relevant.append(mistake['description'])
                
                return relevant[:5]  # Top 5 relevant
        except:
            pass
        return []
    
    def _get_file_rules(self, file_path: str, file_type: str) -> List[str]:
        """Get rules specific to this file type"""
        rules = {
            'jsx': [
                "Use functional components with hooks",
                "Always handle loading and error states",
                "Use proper key props in lists",
                "Avoid inline function definitions in JSX when possible",
            ],
            'py': [
                "Use type hints for function parameters",
                "Handle exceptions properly with specific types",
                "Use async/await consistently",
            ],
            'css': [
                "Use Tailwind classes when possible",
                "Avoid !important",
            ],
        }
        return rules.get(file_type, [])
    
    def _get_existing_patterns(self, file_path: str) -> Dict:
        """Get existing code patterns from the project"""
        patterns = {}
        # TODO: Analyze existing files to extract patterns
        return patterns
    
    def inspect_code(self, code: str, file_type: str) -> Dict:
        """Inspect code for issues during/after writing"""
        issues = []
        warnings = []
        
        for pattern, message in self.error_patterns:
            if re.search(pattern, code):
                issues.append({
                    "type": "pattern_match",
                    "pattern": pattern,
                    "message": message,
                    "severity": "warning"
                })
        
        # Syntax check based on file type
        syntax_result = self._check_syntax(code, file_type)
        if not syntax_result['valid']:
            issues.append({
                "type": "syntax_error",
                "message": syntax_result['error'],
                "severity": "error"
            })
        
        return {
            "valid": len([i for i in issues if i['severity'] == 'error']) == 0,
            "issues": issues,
            "warnings": warnings,
        }
    
    def _check_syntax(self, code: str, file_type: str) -> Dict:
        """Check syntax validity"""
        try:
            if file_type == 'py':
                compile(code, '<string>', 'exec')
                return {"valid": True}
            elif file_type in ['js', 'jsx']:
                # Basic JS syntax check (would need esprima/acorn for full)
                # Check balanced brackets
                brackets = {'(': ')', '[': ']', '{': '}'}
                stack = []
                for char in code:
                    if char in brackets.keys():
                        stack.append(brackets[char])
                    elif char in brackets.values():
                        if not stack or stack.pop() != char:
                            return {"valid": False, "error": "Unbalanced brackets"}
                if stack:
                    return {"valid": False, "error": "Unclosed brackets"}
                return {"valid": True}
            elif file_type == 'json':
                json.loads(code)
                return {"valid": True}
        except SyntaxError as e:
            return {"valid": False, "error": str(e)}
        except json.JSONDecodeError as e:
            return {"valid": False, "error": str(e)}
        except Exception as e:
            return {"valid": False, "error": str(e)}
        
        return {"valid": True}  # Unknown type, assume valid
    
    def is_document_allowed(self, file_path: str, existing_files: List[str]) -> Tuple[bool, str]:
        """Check if creating this document is allowed"""
        filename = os.path.basename(file_path)
        ext = filename.split('.')[-1].lower() if '.' in filename else ''
        
        # Code files are always allowed
        code_extensions = ['py', 'js', 'jsx', 'ts', 'tsx', 'css', 'html', 'sql', 'sh']
        if ext in code_extensions:
            return True, "Code file allowed"
        
        # Check if it's an allowed document type
        if filename in self.allowed_docs:
            return True, "Standard document allowed"
        
        # Check for duplicate documentation
        if ext == 'md':
            # Check if similar doc exists
            existing_md = [f for f in existing_files if f.endswith('.md')]
            base_name = filename.replace('.md', '').lower()
            
            for existing in existing_md:
                existing_base = existing.replace('.md', '').lower()
                # Check for similar names
                if base_name in existing_base or existing_base in base_name:
                    return False, f"Similar document '{existing}' already exists. Update it instead."
            
            # Limit total markdown files
            if len(existing_md) >= 5:
                return False, "Too many documentation files. Consider consolidating."
        
        return True, "File allowed"
    
    def get_file_map(self, user_id: int, project_id: int = None) -> Dict:
        """Get optimized file map for token efficiency"""
        workspace = f"/home/appdev/workspaces/user_{user_id}/projects"
        
        file_map = {
            "generated_at": datetime.now().isoformat(),
            "files": {}
        }
        
        if project_id:
            # Get specific project
            import sqlite3
            conn = sqlite3.connect("/home/appdev/claudebuild/backend/database.db")
            cursor = conn.cursor()
            cursor.execute("SELECT path FROM user_projects WHERE id = ?", (project_id,))
            row = cursor.fetchone()
            conn.close()
            
            if row:
                workspace = row[0]
        
        if not os.path.exists(workspace):
            return file_map
        
        for root, dirs, files in os.walk(workspace):
            dirs[:] = [d for d in dirs if not d.startswith('.') and d not in ['node_modules', '__pycache__']]
            
            for file in files:
                if file.startswith('.'):
                    continue
                
                file_path = os.path.join(root, file)
                rel_path = os.path.relpath(file_path, workspace)
                
                try:
                    stat = os.stat(file_path)
                    ext = file.split('.')[-1] if '.' in file else ''
                    
                    # Read first few lines for summary
                    summary = ""
                    if ext in ['py', 'js', 'jsx', 'ts', 'tsx']:
                        with open(file_path, 'r', errors='ignore') as f:
                            lines = f.readlines()[:10]
                            # Extract imports and function names
                            imports = [l.strip() for l in lines if l.strip().startswith(('import', 'from', 'const', 'function', 'def', 'class'))]
                            summary = "; ".join(imports[:5])
                    
                    file_map["files"][rel_path] = {
                        "size": stat.st_size,
                        "modified": stat.st_mtime,
                        "type": ext,
                        "summary": summary[:200],  # Limit summary length
                        "lines": self._count_lines(file_path),
                    }
                except:
                    pass
        
        return file_map
    
    def _count_lines(self, file_path: str) -> int:
        """Count lines in a file"""
        try:
            with open(file_path, 'r', errors='ignore') as f:
                return sum(1 for _ in f)
        except:
            return 0
    
    def get_edit_suggestion(self, file_path: str, task: str) -> Dict:
        """Suggest where to edit based on task"""
        if not os.path.exists(file_path):
            return {"action": "create", "file": file_path}
        
        try:
            with open(file_path, 'r') as f:
                content = f.read()
                lines = content.split('\n')
            
            # Simple heuristics for edit location
            task_lower = task.lower()
            
            suggestions = []
            
            # Find relevant sections
            for i, line in enumerate(lines):
                line_lower = line.lower()
                
                # Match task keywords to code
                if any(kw in line_lower for kw in task_lower.split()[:3]):
                    suggestions.append({
                        "line": i + 1,
                        "content": line[:100],
                        "reason": "Keyword match"
                    })
                
                # Find function/component definitions
                if any(kw in line for kw in ['function ', 'const ', 'def ', 'class ']):
                    suggestions.append({
                        "line": i + 1,
                        "content": line[:100],
                        "type": "definition"
                    })
            
            return {
                "action": "edit",
                "file": file_path,
                "total_lines": len(lines),
                "suggestions": suggestions[:10],  # Top 10 suggestions
            }
        except:
            return {"action": "read_error", "file": file_path}


# Singleton instance
code_inspector = CodeInspector()
