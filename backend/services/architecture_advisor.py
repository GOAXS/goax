from anthropic import Anthropic
import json
import os
from dotenv import load_dotenv

load_dotenv()

class ArchitectureAdvisor:
    def __init__(self):
        self.anthropic = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        self.architecture_file = "/home/appdev/claudebuild/ARCHITECTURE.json"
    
    async def analyze_architecture(self):
        """
        Analyze current project architecture and save to file
        """
        
        # Scan project structure
        project_structure = self._scan_project()
        
        # Ask Claude to analyze
        response = self.anthropic.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=2000,
            messages=[{
                "role": "user",
                "content": f"""Analyze this project architecture:

{json.dumps(project_structure, indent=2)}

Provide:
1. Current architecture diagram (text-based)
2. Tech stack summary
3. Data flow
4. Recommendations for improvement
5. Scalability assessment

Return as JSON with these keys."""
            }]
        )
        
        architecture = response.content[0].text
        
        # Save to file (strip markdown if present)
        arch_to_save = architecture
        if isinstance(architecture, str):
            # Strip markdown code fences if present
            arch_to_save = architecture.strip()
            if arch_to_save.startswith('```json'):
                arch_to_save = arch_to_save[7:]  # Remove ```json

            if arch_to_save.startswith('```'):
                arch_to_save = arch_to_save[3:]  # Remove ```
            if arch_to_save.endswith('```'):
                arch_to_save = arch_to_save[:-3]  # Remove trailing ```
            arch_to_save = arch_to_save.strip()
            # Parse and re-save as clean JSON
            arch_dict = json.loads(arch_to_save)
            with open(self.architecture_file, 'w') as f:
                json.dump(arch_dict, f, indent=2)
        else:
            with open(self.architecture_file, 'w') as f:
                json.dump(arch_to_save, f, indent=2)
        
        return {
            "status": "success",
            "architecture": architecture,
            "updated": True
        }
    
    def _scan_project(self):
        """Scan project to understand current architecture"""
        import subprocess
        
        structure = {
            "frontend": {
                "framework": "React + Vite",
                "components": [],
                "routes": []
            },
            "backend": {
                "framework": "FastAPI",
                "routes": [],
                "services": []
            },
            "database": {
                "type": "SQLite",
                "tables": []
            }
        }
        
        # Scan components
        try:
            result = subprocess.run(
                ['ls', '/home/appdev/claudebuild/frontend/src/components'],
                capture_output=True,
                text=True
            )
            structure["frontend"]["components"] = result.stdout.strip().split('\n')
        except:
            pass
        
        # Scan backend routes
        try:
            result = subprocess.run(
                ['ls', '/home/appdev/claudebuild/backend/routes'],
                capture_output=True,
                text=True
            )
            structure["backend"]["routes"] = result.stdout.strip().split('\n')
        except:
            pass
        
        # Scan database tables
        try:
            import sqlite3
            conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
            cursor = conn.cursor()
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
            structure["database"]["tables"] = [row[0] for row in cursor.fetchall()]
            conn.close()
        except:
            pass
        
        return structure
    
    def get_current_architecture(self):
        """Get saved architecture"""
        if os.path.exists(self.architecture_file):
            with open(self.architecture_file, 'r') as f:
                return json.loads(f.read())
        return None

architecture_advisor = ArchitectureAdvisor()
