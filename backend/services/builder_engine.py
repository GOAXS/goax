import os
import subprocess
from anthropic import Anthropic
from openai import OpenAI
from dotenv import load_dotenv
from services.github_service import github
from services.database_service import database

load_dotenv()

class BuilderEngine:
    def __init__(self):
        self.anthropic = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        openai_key = os.getenv("OPENAI_API_KEY")
        self.openai = OpenAI(api_key=openai_key) if openai_key else None
        self.project_root = "/home/appdev/claudebuild"
    
    async def build_fullstack(self, user_request: str):
        """Build frontend + backend + database with STUNNING UI"""
        
        steps = []
        
        db_keywords = ['blog', 'store', 'ecommerce', 'user', 'post', 'comment', 'product', 'order', 'task', 'todo', 'social', 'booking', 'inventory']
        needs_database = any(keyword in user_request.lower() for keyword in db_keywords)
        
        if self.openai:
            steps.append("🔄 Translating...")
            spec = await self._translate(user_request)
        else:
            spec = user_request
        
        steps.append("⚙️ Generating beautiful UI...")
        code = await self._generate_beautiful_code(spec)
        
        steps.append("📝 Parsing files...")
        files = self._parse_files(code)
        
        steps.append("💾 Writing files...")
        written = await self._write_files(files)
        
        db_result = None
        if needs_database:
            steps.append("🗄️ Creating database...")
            db_result = database.create_schema_from_description(user_request)
        
        steps.append("🚀 Deploying...")
        await self._deploy()
        
        steps.append("📤 Pushing to GitHub...")
        git_result = github.commit_and_push(f"GOAX: Built {', '.join(written)}")
        
        return {
            "status": "success",
            "steps": steps,
            "files_created": written,
            "database": db_result,
            "github": git_result,
            "preview_url": "http://35.212.62.247:5173",
            "message": f"✅ Beautiful UI: {len(written)} files" + (f" + {len(db_result.get('tables', []))} tables!" if db_result else "!")
        }
    
    async def _translate(self, request: str):
        if not self.openai:
            return request
        response = self.openai.chat.completions.create(
            model="gpt-4o-mini",
            max_tokens=300,
            messages=[{
                "role": "system",
                "content": "Convert to technical spec with design requirements: modern, clean, professional, with animations."
            }, {
                "role": "user",
                "content": request
            }]
        )
        return response.choices[0].message.content
    
    async def _generate_beautiful_code(self, spec: str):
        response = self.anthropic.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=3000,
            messages=[{
                "role": "user",
                "content": f"""Create a STUNNING React component for: {spec}

Requirements:
- Use Tailwind CSS for beautiful styling
- Add smooth animations and transitions
- Modern gradients and shadows
- Responsive design (mobile-first)
- Professional color palette
- Hover effects and micro-interactions
- Clean, spacious layout
- Professional typography

Format:
FILENAME: ComponentName.jsx
```jsx
// Beautiful, production-ready code
```

Make it look like a premium SaaS product!"""
            }],
            system="You are GOAX, an expert UI/UX designer. Create visually stunning, modern interfaces with smooth animations, beautiful gradients, and professional design. Use Tailwind CSS exclusively."
        )
        return response.content[0].text
    
    def _parse_files(self, code: str):
        files = {}
        lines = code.split('\n')
        current_file = None
        current_code = []
        in_code_block = False
        
        for line in lines:
            if line.startswith('FILENAME:') or line.startswith('File:'):
                if current_file and current_code:
                    files[current_file] = '\n'.join(current_code)
                current_file = line.split(':', 1)[1].strip()
                current_code = []
            elif '```' in line:
                in_code_block = not in_code_block
            elif in_code_block:
                current_code.append(line)
        
        if current_file and current_code:
            files[current_file] = '\n'.join(current_code)
        
        return files if files else {"Generated.jsx": code}
    
    async def _write_files(self, files: dict):
        written = []
        for filename, content in files.items():
            if filename.endswith(('.jsx', '.js', '.tsx', '.ts', '.css')):
                filepath = f"{self.project_root}/frontend/src/components/{filename}"
            elif filename.endswith('.py'):
                filepath = f"{self.project_root}/backend/{filename}"
            else:
                filepath = f"{self.project_root}/{filename}"
            
            os.makedirs(os.path.dirname(filepath), exist_ok=True)
            with open(filepath, 'w') as f:
                f.write(content)
            
            written.append(filename)
        
        return written
    
    async def _deploy(self):
        try:
            subprocess.run(['pm2', 'restart', 'claudebuild-frontend'], check=True)
            return True
        except:
            return False

builder = BuilderEngine()
