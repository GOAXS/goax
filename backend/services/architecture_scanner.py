import os
import re
import sqlite3
import json
from pathlib import Path

class ArchitectureScanner:
    def __init__(self):
        self.project_root = "/home/appdev/claudebuild"
        self.frontend_dir = f"{self.project_root}/frontend/src"
        self.backend_dir = f"{self.project_root}/backend"
        self.db_path = f"{self.backend_dir}/database.db"
    
    def scan_all(self):
        """Scan entire architecture"""
        return {
            "frontend": self.scan_frontend(),
            "backend": self.scan_backend(),
            "database": self.scan_database(),
            "infrastructure": self.scan_infrastructure()
        }
    
    # ========== FRONTEND SCANNER ==========
    
    def scan_frontend(self):
        """Scan React components and their relationships"""
        components = {}
        
        # Scan all JSX files
        for root, dirs, files in os.walk(self.frontend_dir):
            for file in files:
                if file.endswith('.jsx') or file.endswith('.js'):
                    filepath = os.path.join(root, file)
                    rel_path = os.path.relpath(filepath, self.frontend_dir)
                    
                    component_data = self._analyze_component(filepath)
                    if component_data:
                        components[rel_path] = component_data
        
        # Build hierarchy
        hierarchy = self._build_component_hierarchy(components)
        
        return {
            "components": components,
            "hierarchy": hierarchy,
            "total_components": len(components)
        }
    
    def _analyze_component(self, filepath):
        """Analyze a single component file"""
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Extract component name
            filename = os.path.basename(filepath)
            component_name = filename.replace('.jsx', '').replace('.js', '')
            
            # Find imports
            imports = []
            import_pattern = r"import\s+(?:{[^}]+}|[\w]+)\s+from\s+['\"]([^'\"]+)['\"]"
            for match in re.finditer(import_pattern, content):
                import_path = match.group(1)
                # Only track local imports
                if import_path.startswith('./') or import_path.startswith('../'):
                    imports.append(import_path)
            
            # Find exported component name
            export_match = re.search(r"export\s+default\s+(?:function\s+)?(\w+)", content)
            if export_match:
                component_name = export_match.group(1)
            
            # Find props
            props = []
            props_match = re.search(r"function\s+\w+\s*\(\s*{([^}]+)}", content)
            if props_match:
                props_str = props_match.group(1)
                props = [p.strip() for p in props_str.split(',')]
            
            # Find state hooks
            state_count = len(re.findall(r"useState\(", content))
            effect_count = len(re.findall(r"useEffect\(", content))
            
            return {
                "name": component_name,
                "file": os.path.basename(filepath),
                "imports": imports,
                "props": props,
                "hooks": {
                    "useState": state_count,
                    "useEffect": effect_count
                },
                "lines": len(content.split('\n'))
            }
        except Exception as e:
            return None
    
    def _build_component_hierarchy(self, components):
        """Build parent-child relationships"""
        hierarchy = {}
        
        # App.jsx is the root
        app_component = None
        for path, data in components.items():
            if data['name'] == 'App' or 'App.jsx' in path:
                app_component = data
                hierarchy['App'] = {
                    "children": [],
                    "imports": data['imports']
                }
                break
        
        # Build tree from imports
        if app_component:
            for imp in app_component['imports']:
                component_name = imp.split('/')[-1]
                hierarchy['App']['children'].append(component_name)
        
        return hierarchy
    
    # ========== BACKEND SCANNER ==========
    
    def scan_backend(self):
        """Scan backend routes and services"""
        routes = self._scan_routes()
        services = self._scan_services()
        
        return {
            "routes": routes,
            "services": services,
            "total_endpoints": sum(len(r['endpoints']) for r in routes.values())
        }
    
    def _scan_routes(self):
        """Scan all API routes"""
        routes = {}
        routes_dir = f"{self.backend_dir}/routes"
        
        if not os.path.exists(routes_dir):
            return routes
        
        for file in os.listdir(routes_dir):
            if file.endswith('.py') and not file.startswith('__'):
                filepath = os.path.join(routes_dir, file)
                route_data = self._analyze_route_file(filepath)
                if route_data:
                    routes[file.replace('.py', '')] = route_data
        
        return routes
    
    def _analyze_route_file(self, filepath):
        """Analyze a route file"""
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            
            endpoints = []
            
            # Find all route decorators
            route_pattern = r"@router\.(get|post|put|delete|patch)\(['\"]([^'\"]+)['\"]"
            for match in re.finditer(route_pattern, content):
                method = match.group(1).upper()
                path = match.group(2)
                endpoints.append({
                    "method": method,
                    "path": path
                })
            
            return {
                "file": os.path.basename(filepath),
                "endpoints": endpoints
            }
        except Exception as e:
            return None
    
    def _scan_services(self):
        """Scan service files"""
        services = {}
        services_dir = f"{self.backend_dir}/services"
        
        if not os.path.exists(services_dir):
            return services
        
        for file in os.listdir(services_dir):
            if file.endswith('.py') and not file.startswith('__'):
                filepath = os.path.join(services_dir, file)
                try:
                    with open(filepath, 'r', encoding='utf-8') as f:
                        content = f.read()
                    
                    # Count classes and functions
                    classes = len(re.findall(r"^class\s+(\w+)", content, re.MULTILINE))
                    functions = len(re.findall(r"^def\s+(\w+)", content, re.MULTILINE))
                    
                    services[file.replace('.py', '')] = {
                        "file": file,
                        "classes": classes,
                        "functions": functions,
                        "lines": len(content.split('\n'))
                    }
                except:
                    pass
        
        return services
    
    # ========== DATABASE SCANNER ==========
    
    def scan_database(self):
        """Scan SQLite database schema"""
        if not os.path.exists(self.db_path):
            return {"tables": {}, "total_tables": 0}
        
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Get all tables
            cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")
            tables = {}
            
            for (table_name,) in cursor.fetchall():
                # Get column info
                cursor.execute(f"PRAGMA table_info({table_name})")
                columns = []
                for col in cursor.fetchall():
                    columns.append({
                        "name": col[1],
                        "type": col[2],
                        "not_null": bool(col[3]),
                        "primary_key": bool(col[5])
                    })
                
                # Get row count
                cursor.execute(f"SELECT COUNT(*) FROM {table_name}")
                row_count = cursor.fetchone()[0]
                
                tables[table_name] = {
                    "columns": columns,
                    "row_count": row_count
                }
            
            conn.close()
            
            return {
                "tables": tables,
                "total_tables": len(tables)
            }
        except Exception as e:
            return {"error": str(e), "tables": {}, "total_tables": 0}
    
    # ========== INFRASTRUCTURE SCANNER ==========
    
    def scan_infrastructure(self):
        """Scan infrastructure setup with real system metrics"""
        import psutil
        
        processes = []
        
        # Get actual running processes
        for proc in psutil.process_iter(['pid', 'name', 'cmdline', 'cpu_percent', 'memory_info', 'status']):
            try:
                cmdline = ' '.join(proc.info['cmdline'] or [])
                svc_name = None
                
                if 'uvicorn' in cmdline and 'port 8000' in cmdline:
                    svc_name = 'Backend API (8000)'
                elif 'uvicorn' in cmdline and 'port 8001' in cmdline:
                    svc_name = 'Testing Center (8001)'
                elif 'vite' in cmdline and '5173' in cmdline:
                    svc_name = 'Frontend (5173)'
                elif 'guardian' in cmdline.lower() or 'port 10000' in cmdline:
                    svc_name = 'Guardian (10000)'
                
                if svc_name:
                    processes.append({
                        "name": svc_name,
                        "pid": proc.info['pid'],
                        "status": proc.info['status'],
                        "cpu": proc.cpu_percent(interval=0.1),
                        "memory": proc.info['memory_info'].rss if proc.info['memory_info'] else 0
                    })
            except (psutil.NoSuchProcess, psutil.AccessDenied):
                pass
        
        # Get system-wide metrics
        cpu_percent = psutil.cpu_percent(interval=0.5)
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        
        return {
            "processes": processes,
            "server": {
                "ip": "35.212.62.247",
                "provider": "GCP",
                "os": "Ubuntu 24"
            },
            "system": {
                "cpu_percent": cpu_percent,
                "memory_total": memory.total,
                "memory_used": memory.used,
                "memory_percent": memory.percent,
                "disk_total": disk.total,
                "disk_used": disk.used,
                "disk_percent": disk.percent
            }
        }

# Global instance
scanner = ArchitectureScanner()
