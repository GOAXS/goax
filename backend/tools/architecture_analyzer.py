from pathlib import Path
import re

async def analyze_project_architecture(project_dir: Path):
    """Analyze codebase and generate architecture data"""
    
    architecture = {
        "frontend": None,
        "backend": None,
        "database": None,
        "apis": [],
        "dataFlow": []
    }
    
    if not project_dir.exists():
        return None
    
    # Detect frontend
    frontend_files = list(project_dir.rglob("*.jsx")) + list(project_dir.rglob("*.tsx")) + list(project_dir.rglob("*.vue"))
    if frontend_files:
        components = set()
        for file_path in frontend_files[:20]:  # Analyze first 20 files
            try:
                content = file_path.read_text(encoding='utf-8', errors='ignore')
                # Find component names
                comp_matches = re.findall(r'(?:function|const)\s+(\w+)\s*(?:\(|=)', content)
                components.update(comp_matches[:5])
            except:
                pass
        
        tech = "React"
        if any(".vue" in str(f) for f in frontend_files):
            tech = "Vue"
        elif any(".tsx" in str(f) for f in frontend_files):
            tech = "React + TypeScript"
        
        architecture["frontend"] = {
            "tech": tech,
            "files": len(frontend_files),
            "components": len(components)
        }
    
    # Detect backend
    backend_files = list(project_dir.rglob("*.py")) + list(project_dir.rglob("*.js")) + list(project_dir.rglob("*.ts"))
    backend_files = [f for f in backend_files if "node_modules" not in str(f) and "frontend" not in str(f)]
    
    if backend_files:
        routes = set()
        tech = "Python"
        
        for file_path in backend_files[:20]:
            try:
                content = file_path.read_text(encoding='utf-8', errors='ignore')
                
                # Detect FastAPI/Flask
                if "fastapi" in content.lower() or "@router" in content:
                    tech = "FastAPI"
                    route_matches = re.findall(r'@router\.(get|post|put|delete)\(["\']([^"\']+)', content)
                    routes.update([r[1] for r in route_matches])
                elif "flask" in content.lower() or "@app.route" in content:
                    tech = "Flask"
                    route_matches = re.findall(r'@app\.route\(["\']([^"\']+)', content)
                    routes.update(route_matches)
                
                # Detect Express.js
                elif "express" in content.lower():
                    tech = "Express.js"
                    route_matches = re.findall(r'app\.(get|post|put|delete)\(["\']([^"\']+)', content)
                    routes.update([r[1] for r in route_matches])
            except:
                pass
        
        architecture["backend"] = {
            "tech": tech,
            "files": len(backend_files),
            "routes": len(routes)
        }
    
    # Detect database
    db_files = []
    db_type = None
    
    for file_path in backend_files[:30]:
        try:
            content = file_path.read_text(encoding='utf-8', errors='ignore')
            
            if "sqlite" in content.lower() or ".db" in content:
                db_type = "SQLite"
            elif "postgresql" in content.lower() or "psycopg" in content.lower():
                db_type = "PostgreSQL"
            elif "mysql" in content.lower():
                db_type = "MySQL"
            elif "mongodb" in content.lower() or "pymongo" in content.lower():
                db_type = "MongoDB"
            elif "firestore" in content.lower():
                db_type = "Firestore"
            
            if db_type:
                # Count table/model definitions
                table_matches = re.findall(r'class\s+(\w+)\s*\(.*(?:Model|Base)', content)
                db_files.extend(table_matches)
                break
        except:
            pass
    
    if db_type:
        architecture["database"] = {
            "type": db_type,
            "tables": len(set(db_files)) if db_files else "Unknown"
        }
    
    # Detect external APIs
    api_patterns = [
        (r'anthropic|claude', 'Anthropic API'),
        (r'openai|gpt', 'OpenAI API'),
        (r'stripe', 'Stripe API'),
        (r'twilio', 'Twilio API'),
        (r'sendgrid', 'SendGrid API'),
        (r'aws|boto3', 'AWS SDK'),
        (r'google.*cloud|gcp', 'Google Cloud API')
    ]
    
    for file_path in backend_files[:30]:
        try:
            content = file_path.read_text(encoding='utf-8', errors='ignore').lower()
            for pattern, api_name in api_patterns:
                if re.search(pattern, content):
                    if not any(api['name'] == api_name for api in architecture["apis"]):
                        architecture["apis"].append({
                            "name": api_name,
                            "type": "External Service"
                        })
        except:
            pass
    
    return architecture
