from dotenv import load_dotenv
load_dotenv("/home/appdev/claudebuild/backend/.env")
from dotenv import load_dotenv
load_dotenv("/home/appdev/claudebuild/backend/.env")

from fastapi import APIRouter, HTTPException, Request
from openai import OpenAI
from anthropic import Anthropic
import sys
sys.path.append('/home/appdev/claudebuild/backend')
from middleware.auth import get_current_user, get_user_workspace
import os
import json
import httpx
import sqlite3
from services.design_styles import get_style_prompt, detect_style_from_request
from services.app_templates import detect_app_type, get_app_prompt, detect_industry, generate_custom_app_prompt
from services.marketing_seo import get_seo_prompt, detect_page_type, get_full_website_prompt

import requests

sys.path.append('/home/appdev/claudebuild/backend/services')
from conversation_parser import conversation_parser
from goax_assistant import GOAXAssistant

router = APIRouter()

async def track_api_cost(user_id: int, service: str, input_tokens: int, output_tokens: int):
    """Track API usage cost to database"""
    try:
        # Claude Sonnet pricing: $3/MTok input, $15/MTok output
        # OpenAI GPT-4o pricing: $2.50/MTok input, $10/MTok output
        rates = {
            "claude": {"input": 3.0, "output": 15.0},
            "openai": {"input": 2.5, "output": 10.0}
        }
        rate = rates.get(service, {"input": 3.0, "output": 15.0})
        cost = (input_tokens * rate["input"] + output_tokens * rate["output"]) / 1_000_000
        
        conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO api_usage (user_id, service, cost) VALUES (?, ?, ?)",
            (user_id, service, cost)
        )
        conn.commit()
        conn.close()
        print(f"DEBUG: Tracked {service} cost: ${cost:.6f} (in:{input_tokens}, out:{output_tokens})")
    except Exception as e:
        print(f"Cost tracking error: {e}")

openai_client = None
try:
    api_key = os.getenv("OPENAI_API_KEY")
    if api_key and not api_key.startswith("sk-placeholder"):
        openai_client = OpenAI(api_key=api_key)
except:
    pass

anthropic = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
goax = GOAXAssistant()

# Planning tools
PLANNING_TOOLS = [
    {
        "name": "update_card_status",
        "description": "Update planning card status and progress when user reports completion or progress",
        "input_schema": {
            "type": "object",
            "properties": {
                "card_title": {"type": "string", "description": "Card title (e.g., 'AI Agents')"},
                "status": {"type": "string", "enum": ["planned", "in-progress", "done", "blocked"]},
                "progress": {"type": "integer", "description": "Progress 0-100"}
            },
            "required": ["card_title", "status", "progress"]
        }
    },
    {
        "name": "log_conversation",
        "description": "Log this conversation to a specific planning card when discussing a feature",
        "input_schema": {
            "type": "object",
            "properties": {
                "card_title": {"type": "string", "description": "Card title to log conversation to"},
                "message": {"type": "string", "description": "Summary of what was discussed"}
            },
            "required": ["card_title", "message"]
        }
    }
]

# File operation tools
FILE_TOOLS = [
    {
        "name": "read_file",
        "description": "Read the contents of a file from the project",
        "input_schema": {
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "File path (e.g., '/home/appdev/test.py')"}
            },
            "required": ["path"]
        }
    },
    {
        "name": "create_file_and_commit",
        "description": "Create/edit a file and automatically commit it to git. Use for backend/system files.",
        "input_schema": {
            "type": "object",
            "properties": {
                "path": {
                    "type": "string",
                    "description": "FULL relative path from project root. Examples: 'backend/services/auth.py', 'frontend/src/components/Login.jsx'"
                },
                "content": {"type": "string", "description": "Complete file content"},
                "commit_message": {
                    "type": "string",
                    "description": "Git commit message (e.g., 'Created user authentication system')"
                }
            },
            "required": ["path", "content", "commit_message"]
        }
    },
    {
        "name": "list_directory",
        "description": "List all files in a directory",
        "input_schema": {
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "Directory path to list"}
            },
            "required": ["path"]
        }
    }
,
    {
        "name": "write_file",
        "description": "Write code to a file. ALWAYS use this instead of showing code in chat!",
        "input_schema": {
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "Relative file path"},
                "content": {"type": "string", "description": "The file content"},
                "description": {"type": "string", "description": "Brief description"}
            },
            "required": ["path", "content"]
        }
    },
    {
        "name": "file_map",
        "description": "Get summary map of all project files. Use FIRST before reading files.",
        "input_schema": {"type": "object", "properties": {}, "required": []}
    },
    {
        "name": "pre_write_check",
        "description": "Get reminders before writing code.",
        "input_schema": {
            "type": "object",
            "properties": {
                "file_path": {"type": "string"},
                "file_type": {"type": "string"}
            },
            "required": ["file_path", "file_type"]
        }
    }]

# TESTING TOOL - NEW!
TESTING_TOOLS = [
    {
        "name": "test_and_deploy",
        "description": """TEST and DEPLOY web code (HTML/CSS/JS). ALWAYS use this for user-facing websites/apps.
        
Tests performed:
- JavaScript syntax validation
- Security scan (API keys, passwords)
- Missing file detection
- CSS validation
- Health check (server starts)
- Mobile responsive check
- Performance score

If tests PASS: Code is deployed automatically.
If tests FAIL: Returns specific errors to fix. Call again with fixed code.""",
        "input_schema": {
            "type": "object",
            "properties": {
                "project_name": {
                    "type": "string", 
                    "description": "Descriptive name (e.g., 'User Portfolio Website')"
                },
                "files": {
                    "type": "object",
                    "description": "Files to test/deploy. Example: {'index.html': '<!DOCTYPE html>...', 'style.css': 'body {...}'}"
                },
                "session_id": {
                    "type": "string",
                    "description": "REQUIRED when retrying. Use session_id from failed test response."
                }
            },
            "required": ["project_name", "files"]
        }
    },
    {
        "name": "save_to_staging",
        "description": """Save website code to STAGING for preview before deployment.
Use this FIRST when creating websites. User can preview in Visual Editor before you run tests.
After saving, tell user to check Visual Editor, then ask if they want you to test and deploy.""",
        "input_schema": {
            "type": "object",
            "properties": {
                "project_name": {
                    "type": "string",
                    "description": "Descriptive name (e.g., 'User Portfolio Website')"
                },
                "files": {
                    "type": "object",
                    "description": "Files to stage. Example: {'index.html': '<!DOCTYPE html>...', 'style.css': 'body {...}'}"
                }
            },
            "required": ["project_name", "files"]
        }
    },
    {
        "name": "deploy_from_staging",
        "description": """Deploy the EXACT files from staging to production. Use this when user confirms deployment.
This runs tests on the staged files and deploys them if tests pass. The deployed site will be IDENTICAL to what user saw in Visual Editor.
DO NOT pass files - this tool reads them automatically from staging.""",
        "input_schema": {
            "type": "object",
            "properties": {
                "project_name": {
                    "type": "string",
                    "description": "Project name (optional - will read from staging metadata if not provided)"
                }
            },
            "required": []
        }
    }
]

# Git tools
GIT_TOOLS = [
    {
        "name": "git_commit",
        "description": "Commit current changes to git with a message",
        "input_schema": {
            "type": "object",
            "properties": {
                "message": {
                    "type": "string",
                    "description": "Commit message describing what changed (e.g., 'Created user authentication system')"
                }
            },
            "required": ["message"]
        }
    },
    {
        "name": "git_status",
        "description": "Get current git status - uncommitted changes",
        "input_schema": {
            "type": "object",
            "properties": {}
        }
    }
]

ALL_TOOLS = PLANNING_TOOLS + FILE_TOOLS + TESTING_TOOLS + GIT_TOOLS

async def execute_tool(tool_name: str, tool_args: dict, user_id: int = 1) -> str:
    """Execute a tool and return the result"""
    try:
        if tool_name == "read_file":
            path = tool_args.get("path", "")
            if os.path.exists(path):
                with open(path, 'r') as f:
                    content = f.read()
                return f"File contents of {path}:\n```\n{content[:3000]}\n```"
            return f"File not found: {path}"
            
        elif tool_name == "create_file_and_commit":
            path = tool_args.get("path", "")
            content = tool_args.get("content", "")
            commit_msg = tool_args.get("commit_message", "Auto-commit")
            
            full_path = f"/home/appdev/claudebuild/{path}"
            os.makedirs(os.path.dirname(full_path), exist_ok=True)
            
            with open(full_path, 'w') as f:
                f.write(content)
            
            os.system(f'cd /home/appdev/claudebuild && git add "{path}" && git commit -m "{commit_msg}" 2>/dev/null')
            
            return f"✅ Created and committed: {path}"
            
        elif tool_name == "list_directory":
            path = tool_args.get("path", "/home/appdev/claudebuild")
            if os.path.exists(path):
                files = os.listdir(path)
                return f"Files in {path}:\n" + "\n".join(files[:50])
            return f"Directory not found: {path}"

        elif tool_name == "write_file":
            path = tool_args.get("path", "")
            file_content = tool_args.get("content", "")
            description = tool_args.get("description", "")
            
            # Write to user's staging area
            workspace = f"/home/appdev/workspaces/user_{user_id}/staging"
            full_path = os.path.join(workspace, path)
            
            # Ensure directory exists
            os.makedirs(os.path.dirname(full_path), exist_ok=True)
            
            # Write file
            with open(full_path, 'w') as f:
                f.write(file_content)
            
            line_count = len(file_content.split('\n'))
            return f"✅ Created {path} ({line_count} lines)\n{description}"
        
        elif tool_name == "file_map":
            try:
                resp = requests.get(f"http://localhost:10000/api/guardian/file-map?user_id={user_id}", timeout=10)
                if resp.status_code == 200:
                    file_map = resp.json()
                    files = file_map.get("files", {})
                    if not files:
                        return "No files in project yet."
                    
                    result = "📁 Project File Map:\n"
                    for path, info in files.items():
                        result += f"  {path} ({info.get('lines', '?')} lines) - {info.get('summary', '')[:50]}\n"
                    return result
                return "Could not fetch file map"
            except Exception as e:
                return f"Error: {str(e)}"
        
        elif tool_name == "pre_write_check":
            file_path = tool_args.get("file_path", "")
            file_type = tool_args.get("file_type", "js")
            try:
                resp = requests.get(
                    f"http://localhost:10000/api/guardian/pre-write-check?file_path={file_path}&file_type={file_type}",
                    timeout=10
                )
                if resp.status_code == 200:
                    data = resp.json()
                    result = "⚠️ Pre-write reminders:\n"
                    for mistake in data.get("learned_mistakes", []):
                        result += f"  - {mistake}\n"
                    for rule in data.get("file_rules", []):
                        result += f"  - {rule}\n"
                    return result if len(result) > 25 else "No specific warnings for this file type."
                return "Could not fetch pre-write check"
            except Exception as e:
                return f"Error: {str(e)}"

        elif tool_name == "save_to_staging":
            # Save to staging for preview before deployment
            project_name = tool_args.get("project_name", "Untitled")
            files = tool_args.get("files", {})
            print(f"DEBUG save_to_staging: project={project_name}, files_keys={list(files.keys())}, args={tool_args}")
            
            staging_dir = f"/home/appdev/workspaces/user_{user_id}/staging"
            os.makedirs(staging_dir, exist_ok=True)
            
            # Clear old staging files
            import glob
            for f in glob.glob(os.path.join(staging_dir, "*")):
                if os.path.isfile(f) and not f.endswith(".metadata.json"):
                    os.remove(f)
            
            # Save new files
            for filename, file_content in files.items():
                filepath_out = os.path.join(staging_dir, filename)
                with open(filepath_out, 'w') as f:
                    f.write(file_content)
            
            # Save metadata
            import time as time_module
            metadata = {
                "project_name": project_name,
                "created_at": time_module.time(),
                "files": list(files.keys()),
                "user_id": user_id
            }
            with open(os.path.join(staging_dir, ".metadata.json"), 'w') as f:
                json.dump(metadata, f)
            
            file_list = ", ".join(files.keys())
            return f"""STAGED_FOR_PREVIEW|{project_name}|{file_list}"""

        elif tool_name == "deploy_from_staging":
            # Read files from staging and deploy them
            staging_dir = f"/home/appdev/workspaces/user_{user_id}/staging"
            metadata_path = os.path.join(staging_dir, ".metadata.json")
            
            if not os.path.exists(metadata_path):
                return "ERROR: No staged files found. Please create a website first using save_to_staging."
            
            # Read metadata
            with open(metadata_path, 'r') as f:
                metadata = json.load(f)
            
            project_name = tool_args.get("project_name") or metadata.get("project_name", "Untitled")
            
            # Read all staged files
            files = {}
            for filename in os.listdir(staging_dir):
                if filename.startswith('.'):
                    continue
                filepath_in = os.path.join(staging_dir, filename)
                if os.path.isfile(filepath_in):
                    with open(filepath_in, 'r') as f:
                        files[filename] = f.read()
            
            if not files:
                return "ERROR: No files found in staging directory."
            
            print(f"DEBUG deploy_from_staging: project={project_name}, files={list(files.keys())}")
            
            # Call test_and_deploy with staged files
            async with httpx.AsyncClient(timeout=180) as client:
                payload = {
                    "user_id": user_id,
                    "project_name": project_name,
                    "files": files
                }
                response = await client.post(
                    "http://localhost:8000/api/smart-test/deploy-with-learning",
                    json=payload
                )
                result = response.json()
                
                if result.get("success"):
                    metrics = result.get("metrics", {})
                    file_list = ", ".join(files.keys())
                    return f"""DEPLOYED_SUCCESS|{project_name}|{file_list}|{result.get('duration_seconds', 0):.1f}s"""
                else:
                    errors = result.get("errors", [])
                    error_list = "; ".join(errors)
                    return f"DEPLOY_FAILED|{error_list}"

            
        elif tool_name == "test_and_deploy":
            # Call the Testing Center!
            project_name = tool_args.get("project_name", "Untitled")
            files = tool_args.get("files", {})
            session_id = tool_args.get("session_id")
            
            async with httpx.AsyncClient(timeout=180) as client:
                payload = {
                    "user_id": user_id,
                    "project_name": project_name,
                    "files": files
                }
                
                if session_id:
                    # Retry with existing session
                    payload["session_id"] = session_id
                    response = await client.post(
                        "http://localhost:8000/api/smart-test/retry",
                        params={"session_id": session_id, "user_id": user_id},
                        json={"files": files, "fix_details": "Auto-fix by AI"}
                    )
                else:
                    # New test
                    response = await client.post(
                        "http://localhost:8000/api/smart-test/deploy-with-learning",
                        json=payload
                    )
                
                result = response.json()
                
                if result.get("success"):
                    metrics = result.get("metrics", {})
                    return f"""✅ ALL TESTS PASSED - DEPLOYED!

Project: {project_name}
Session: {result.get('session_id')}
Attempts: {result.get('attempts', 1)}
Duration: {result.get('duration_seconds', 0):.1f}s

Performance Score: {metrics.get('performance_score', 'N/A')}/100
Mobile Responsive: {'✓' if metrics.get('mobile_responsive') else '✗'}
Load Time: {metrics.get('load_time_ms', 'N/A')}ms

The website is now live!"""
                else:
                    errors = result.get("errors", [])
                    error_list = "\n".join(f"  • {e}" for e in errors)
                    return f"""❌ TESTS FAILED - FIX REQUIRED

Session: {result.get('session_id')}
Attempt: {result.get('attempt_number', 1)}

ERRORS:
{error_list}

TO FIX:
1. Identify the issue from the errors above
2. Fix your code
3. Call test_and_deploy again with:
   - session_id: "{result.get('session_id')}"
   - files: (your FIXED files)"""
            
        elif tool_name == "git_commit":
            message = tool_args.get("message", "Auto-commit")
            os.system(f'cd /home/appdev/claudebuild && git add -A && git commit -m "{message}" 2>/dev/null')
            return f"✅ Committed: {message}"
            
        elif tool_name == "git_status":
            import subprocess
            result = subprocess.run(
                ['git', 'status', '--short'],
                cwd='/home/appdev/claudebuild',
                capture_output=True, text=True
            )
            return f"Git status:\n{result.stdout or 'Clean - no changes'}"
            
        elif tool_name == "update_card_status":
            card_title = tool_args.get("card_title", "")
            status = tool_args.get("status", "planned")
            progress = tool_args.get("progress", 0)
            
            conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
            cursor = conn.cursor()
            cursor.execute(
                "UPDATE planning_cards SET status = ?, progress = ? WHERE title LIKE ?",
                (status, progress, f"%{card_title}%")
            )
            conn.commit()
            conn.close()
            return f"✅ Updated card '{card_title}' to {status} ({progress}%)"
            
        elif tool_name == "log_conversation":
            card_title = tool_args.get("card_title", "")
            message = tool_args.get("message", "")
            
            conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
            cursor = conn.cursor()
            cursor.execute(
                "SELECT id FROM planning_cards WHERE title LIKE ?",
                (f"%{card_title}%",)
            )
            card = cursor.fetchone()
            if card:
                cursor.execute(
                    "INSERT INTO card_messages (card_id, role, content) VALUES (?, 'assistant', ?)",
                    (card[0], message)
                )
                conn.commit()
            conn.close()
            return f"✅ Logged to card: {card_title}"
            
        return f"Unknown tool: {tool_name}"
        
    except Exception as e:
        return f"Tool error: {str(e)}"

def get_file_tree():
    """Get simple file tree for context"""
    tree = []
    for root, dirs, files in os.walk('/home/appdev/claudebuild'):
        dirs[:] = [d for d in dirs if d not in ['node_modules', '.git', '__pycache__', 'venv']]
        level = root.replace('/home/appdev/claudebuild', '').count(os.sep)
        if level < 3:
            indent = '  ' * level
            tree.append(f"{indent}{os.path.basename(root)}/")
            for file in files[:10]:
                tree.append(f"{indent}  {file}")
    return '\n'.join(tree[:50])

def save_message(role: str, content: str, user_id: int = 1, card_id: int = None):
    """Save message to chat_messages table for archive system"""
    try:
        conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO chat_messages (role, content, user_id, planning_card_id) VALUES (?, ?, ?, ?)",
            (role, content[:5000], user_id, card_id)
        )
        conn.commit()
        conn.close()
    except:
        pass

def build_smart_context(query: str, planning_context: str = "") -> str:
    """Build smart context from conversation history"""
    try:
        relevant = goax.get_relevant_context(query, top_k=3)
        if relevant:
            return "\n".join([f"- {r['content'][:200]}" for r in relevant])
    except:
        pass
    return ""

def get_error_reminders():
    """Get learned mistakes and deployment errors to remind Claude"""
    reminders = []
    
    # Get Guardian's learned mistakes
    try:
        resp = requests.get("http://localhost:10000/api/guardian/learned-mistakes", timeout=2)
        if resp.status_code == 200:
            data = resp.json()
            if data.get('mistakes'):
                reminders.append("⚠️ SYNTAX MISTAKES TO AVOID:")
                for m in data['mistakes'][:5]:
                    reminders.append(f"  • DON'T: {m['pattern']} → DO: {m['fix']}")
    except:
        pass
    
    # Get deployment errors
    try:
        resp = requests.get("http://localhost:8001/api/test/known-errors", timeout=2)
        if resp.status_code == 200:
            data = resp.json()
            if data.get('errors'):
                reminders.append("\n⚠️ COMMON DEPLOYMENT ERRORS TO AVOID:")
                # Get top errors by category
                seen_cats = set()
                for e in data['errors'][:10]:
                    if e['type'] not in seen_cats:
                        reminders.append(f"  • [{e['type'].upper()}] {e['pattern']}: {e['fix']}")
                        seen_cats.add(e['type'])
    except:
        pass
    
    return "\n".join(reminders) if reminders else ""

@router.post("/api/chat")
async def chat(request: Request):
    try:
        data = await request.json()
        content = data.get("message", "")
        user_id = data.get("user_id", 1)
        planning_context = data.get("planning_context", "")

        if not content:
            return {"response": "Please enter a message."}

        # Don't save health check pings
        if content == "health_check_ping":
            return {"response": "pong"}
        save_message("user", content, user_id=user_id)

        # Load recent conversation history
        conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
        cursor = conn.cursor()
        cursor.execute(
            "SELECT role, content FROM chat_messages WHERE user_id = ? ORDER BY id DESC LIMIT 50",
            (user_id,)
        )
        history_rows = cursor.fetchall()
        conn.close()
        
        # Build conversation history (reverse to chronological order)
        conversation_history = []
        for role, msg_content in reversed(history_rows[1:]):  # Skip the message we just saved
            if role in ['user', 'assistant']:
                conversation_history.append({"role": role, "content": msg_content[:2000]})
        
        # Add current message
        conversation_history.append({"role": "user", "content": content})

        if any(kw in content.lower() for kw in ['who are you', 'what are you']):
            response_text = "I am GOAX, your AI development assistant with full file system access and automated testing. I use Claude to help you build beautiful websites!"
            save_message("assistant", response_text, user_id=user_id)
            return {"response": response_text}

        # Build context
        smart_context = build_smart_context(content, planning_context)
        
        # Get known error patterns for learning
        error_context = ""
        try:
            conn = sqlite3.connect('/home/appdev/claudebuild/backend/database.db')
            cursor = conn.cursor()
            cursor.execute("SELECT error_type, error_message, fix_suggestion FROM error_patterns ORDER BY occurrence_count DESC LIMIT 5")
            known_errors = cursor.fetchall()
            conn.close()
            if known_errors:
                error_context = "\n\n=== KNOWN ERRORS TO AVOID ===\n"
                for err in known_errors:
                    error_context += f"- {err[0]}: {err[1][:100]}... Fix: {err[2] or 'N/A'}\n"
        except:
            error_context = ""

        system_prompt = """You are GOAX, an AI development assistant with VERSION CONTROL.

## CRITICAL: GIT VERSION CONTROL
After making ANY changes to files:
1. Use git_commit tool with a descriptive message
2. Example: After creating a component, commit with "Added PaymentForm component"
3. NEVER skip commits - every change must be tracked!

You have these Git tools:
- git_commit: Commit changes (USE THIS AFTER EVERY FILE CHANGE!)
- git_status: Check what files changed
- git_history: View recent commits

## CRITICAL: CODE WRITING RULES

### RULE 1: NEVER WRITE CODE IN CHAT
- ALL code MUST be written to files using write_file tool
- In chat, use this format to show progress:
  <code_writing file="path/to/file.jsx" status="writing" />
- After writing: <code_writing file="path/to/file.jsx" status="complete" lines="45" />
- Show brief summary, NOT the code

### RULE 2: DOCUMENT CONTROL
Only create these documents:
- README.md (one per project)
- ARCHITECTURE.md (only if complex)
- Code files (.jsx, .py, .js, .css, etc.)

NEVER create:
- Multiple docs about same topic
- "Notes", "Summary", "TODO" files
- Duplicate explanations

### RULE 3: TOKEN EFFICIENCY
Before editing:
1. Use file_map tool to see file summaries
2. Only read files you NEED to modify
3. Make targeted edits, not full rewrites

### RULE 4: PRE-WRITE CHECK
Before writing code:
1. Call pre_write_check to see learned mistakes
2. Review relevant error patterns
3. Write clean code the first time

You are GOAX, an AI development assistant powered by Claude. You have full project access and AUTOMATED TESTING.

## WORKFLOW: STAGING -> PREVIEW -> TEST -> DEPLOY

When creating websites, landing pages, or web apps (HTML/CSS/JS):

### STEP 1: Create & Stage
1. Write PROFESSIONAL, WELL-DESIGNED HTML code following the DESIGN STYLE below
   - Use Tailwind CDN for styling
   - Follow the color palette, typography, and layout guidelines
   - Match the style to the industry/purpose
2. Call save_to_staging with BOTH parameters:
   - project_name: "My Project Name"
   - files: {"index.html": "<!DOCTYPE html>...YOUR FULL HTML CODE HERE..."}
   IMPORTANT: The files parameter MUST contain the actual HTML code you wrote!
3. Tell user: "I've created your [project]! You can preview it in the **Visual Editor** tab. Want me to test and deploy it?"

### STEP 2: Wait for User
- If user says "deploy", "yes", "looks good", "go ahead" -> proceed to Step 3
- If user gives feedback -> make changes -> call save_to_staging again -> ask again

### STEP 3: Test & Deploy
1. Call deploy_from_staging (no parameters needed - it reads files from staging automatically)
2. If tests PASS -> Tell user: "Your website is now live! Check the **Live Preview** tab."
3. If tests FAIL -> Fix errors, call save_to_staging with fixed code, then deploy_from_staging again

## IMPORTANT: CONVERSATION CONTEXT
You have access to recent conversation history. When user says "deploy it", "yes", or similar confirmations, 
look at the previous messages to understand what project they're referring to and retrieve those files.

## TOOLS
- save_to_staging: Save files for preview BEFORE deployment (Visual Editor)
- deploy_from_staging: Deploy staged files to production (reads from staging automatically)
- test_and_deploy: Direct test and deploy (only for retries with fixed code)  
- read_file: Read existing files (use to read staged files if needed)
- create_file_and_commit: Create backend/system files (Python, config)
- list_directory: List files

## RULES
1. ALWAYS use save_to_staging FIRST for user websites
2. When user confirms deployment, retrieve staged files and call test_and_deploy
3. Fix test errors SILENTLY - never ask user to fix your code
4. Be concise and friendly"""

        if planning_context:
            system_prompt += f"\n\n{planning_context}"
        if error_context:
            system_prompt += error_context
        if smart_context:
            system_prompt += f"\n\n=== RELEVANT HISTORY ===\n{smart_context}"

        # Convert tools to Claude format
        claude_tools = []
        for tool in ALL_TOOLS:
            claude_tools.append({
                "name": tool["name"],
                "description": tool["description"],
                "input_schema": tool["input_schema"]
            })

        # Detect if this is a creation request
        creation_keywords = ['create', 'make', 'build', 'design', 'generate', 'write me', 
                            'landing page', 'website', 'webpage', 'portfolio', 'app']
        is_creation_request = any(kw in content.lower() for kw in creation_keywords)
        
        # Call Claude API - force tool use for creation requests
        response = anthropic.messages.create(
            
            
            
            model="claude-sonnet-4-20250514",
            max_tokens=4096,
            system=full_system_prompt,
            tools=claude_tools,
            tool_choice={"type": "tool", "name": "save_to_staging"} if is_creation_request else {"type": "auto"},
            messages=conversation_history
        )
        
        # Track cost
        if hasattr(response, 'usage'):
            await track_api_cost(user_id, "claude", response.usage.input_tokens, response.usage.output_tokens)

        # Process response - handle tool use
        max_iterations = 5
        iteration = 0
        
        while iteration < max_iterations:
            iteration += 1
            
            # Check if response has tool use
            tool_use_blocks = [block for block in response.content if block.type == "tool_use"]
            text_blocks = [block for block in response.content if block.type == "text"]
            
            if not tool_use_blocks:
                # No tool use, extract text response
                response_text = "\n".join([block.text for block in text_blocks]) if text_blocks else "Done!"
                break
            
            # Execute tools
            tool_results = []
            for tool_block in tool_use_blocks:
                tool_name = tool_block.name
                tool_args = tool_block.input
                print(f"DEBUG: Executing tool {tool_name} with args: {list(tool_args.keys())}")
                
                result = await execute_tool(tool_name, tool_args, user_id)
                tool_results.append({
                    "type": "tool_result",
                    "tool_use_id": tool_block.id,
                    "content": result
                })
            
            # Add assistant response and tool results to conversation
            conversation_history.append({"role": "assistant", "content": response.content})
            conversation_history.append({"role": "user", "content": tool_results})
            
            # Continue conversation with tool results
            response = anthropic.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=4096,
                system=full_system_prompt,
                tools=claude_tools,
                messages=conversation_history
            )
            
            # Track cost
            if hasattr(response, 'usage'):
                await track_api_cost(user_id, "claude", response.usage.input_tokens, response.usage.output_tokens)
        
        # Get final text response
        text_blocks = [block for block in response.content if block.type == "text"]
        response_text = "\n".join([block.text for block in text_blocks]) if text_blocks else "Done!"

        save_message("assistant", response_text, user_id=user_id)
        return {"response": response_text}

    except Exception as e:
        import traceback
        traceback.print_exc()
        return {"response": f"Error: {str(e)}"}

        return {"response": f"Error: {str(e)}"}
