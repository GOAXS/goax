"""
Project Analyzer Service
AI-powered analysis of imported projects
"""

import os
import json
import re
from typing import Dict, List, Optional
from datetime import datetime

class ProjectAnalyzer:
    """Analyze project structure, tech stack, and provide recommendations"""
    
    # Tech stack detection patterns
    TECH_PATTERNS = {
        # Frontend Frameworks
        "react": ["react", "jsx", "tsx", "React."],
        "vue": ["vue", ".vue", "Vue."],
        "angular": ["@angular", "ng-", "angular.json"],
        "svelte": [".svelte", "svelte"],
        "next.js": ["next.config", "_app.js", "_app.tsx"],
        "nuxt": ["nuxt.config"],
        
        # Backend Frameworks
        "express": ["express", "app.listen", "router.get"],
        "django": ["django", "wsgi", "asgi", "settings.py"],
        "flask": ["flask", "Flask(", "@app.route"],
        "fastapi": ["fastapi", "FastAPI", "@app.get"],
        "rails": ["rails", "Gemfile", "application.rb"],
        "laravel": ["laravel", "artisan", "eloquent"],
        "spring": ["springframework", "@Controller", "@Service"],
        
        # Databases
        "mongodb": ["mongoose", "mongodb", "MongoClient"],
        "postgresql": ["psycopg", "postgres", "pg_"],
        "mysql": ["mysql", "pymysql", "mysql2"],
        "sqlite": ["sqlite", "sqlite3"],
        "redis": ["redis", "Redis("],
        "supabase": ["supabase", "@supabase/"],
        "firebase": ["firebase", "firestore"],
        
        # CSS Frameworks
        "tailwind": ["tailwind", "tailwindcss"],
        "bootstrap": ["bootstrap"],
        "material-ui": ["@mui", "material-ui"],
        "chakra": ["@chakra-ui"],
        
        # Languages
        "typescript": [".ts", ".tsx", "tsconfig"],
        "python": [".py", "requirements.txt", "setup.py"],
        "javascript": [".js", ".mjs"],
        "php": [".php", "composer.json"],
        "ruby": [".rb", "Gemfile"],
        "java": [".java", "pom.xml", "build.gradle"],
        "go": [".go", "go.mod"],
        "rust": [".rs", "Cargo.toml"],
        
        # Tools & Build
        "webpack": ["webpack.config"],
        "vite": ["vite.config"],
        "docker": ["Dockerfile", "docker-compose"],
        "kubernetes": ["k8s", ".yaml"],
        "github-actions": [".github/workflows"],
        "vercel": ["vercel.json"],
        "netlify": ["netlify.toml"],
    }
    
    # Security patterns to check
    SECURITY_PATTERNS = [
        (r'api[_-]?key\s*[=:]\s*["\'][^"\']+["\']', "Hardcoded API key"),
        (r'password\s*[=:]\s*["\'][^"\']+["\']', "Hardcoded password"),
        (r'secret\s*[=:]\s*["\'][^"\']+["\']', "Hardcoded secret"),
        (r'Bearer\s+[a-zA-Z0-9_-]+', "Exposed bearer token"),
        (r'sk-[a-zA-Z0-9]{20,}', "OpenAI API key exposed"),
        (r'AKIA[0-9A-Z]{16}', "AWS access key exposed"),
        (r'mongodb\+srv://[^@]+:[^@]+@', "MongoDB connection string with credentials"),
    ]
    
    def __init__(self):
        pass
    
    def analyze_project(self, project_path: str) -> Dict:
        """Perform comprehensive project analysis"""
        if not os.path.exists(project_path):
            return {"error": "Project path not found"}
        
        analysis = {
            "analyzed_at": datetime.now().isoformat(),
            "project_path": project_path,
            "summary": {},
            "tech_stack": {},
            "architecture": {},
            "file_structure": {},
            "code_quality": {},
            "security": {},
            "performance": {},
            "recommendations": [],
            "improvement_roadmap": []
        }
        
        # Collect all files
        all_files = self._collect_files(project_path)
        
        # Basic stats
        analysis["summary"] = self._get_summary(project_path, all_files)
        
        # Detect tech stack
        analysis["tech_stack"] = self._detect_tech_stack(project_path, all_files)
        
        # Analyze architecture
        analysis["architecture"] = self._analyze_architecture(project_path, all_files)
        
        # Analyze file structure
        analysis["file_structure"] = self._analyze_structure(project_path, all_files)
        
        # Code quality analysis
        analysis["code_quality"] = self._analyze_code_quality(project_path, all_files)
        
        # Security audit
        analysis["security"] = self._security_audit(project_path, all_files)
        
        # Performance analysis
        analysis["performance"] = self._analyze_performance(project_path, all_files)
        
        # Generate recommendations
        analysis["recommendations"] = self._generate_recommendations(analysis)
        
        # Generate improvement roadmap
        analysis["improvement_roadmap"] = self._generate_roadmap(analysis)
        
        return analysis
    
    def _collect_files(self, project_path: str) -> List[Dict]:
        """Collect all files in project"""
        files = []
        skip_dirs = {'.git', 'node_modules', '__pycache__', 'vendor', '.next', 'dist', 'build', '.cache'}
        
        for root, dirs, filenames in os.walk(project_path):
            dirs[:] = [d for d in dirs if d not in skip_dirs]
            
            for filename in filenames:
                filepath = os.path.join(root, filename)
                rel_path = os.path.relpath(filepath, project_path)
                
                try:
                    stat = os.stat(filepath)
                    ext = os.path.splitext(filename)[1].lower()
                    
                    files.append({
                        "path": rel_path,
                        "name": filename,
                        "ext": ext,
                        "size": stat.st_size,
                        "modified": stat.st_mtime
                    })
                except:
                    pass
        
        return files
    
    def _get_summary(self, project_path: str, files: List[Dict]) -> Dict:
        """Get project summary statistics"""
        total_size = sum(f["size"] for f in files)
        
        # Count by extension
        ext_counts = {}
        for f in files:
            ext = f["ext"] or "no_ext"
            ext_counts[ext] = ext_counts.get(ext, 0) + 1
        
        # Sort by count
        top_extensions = sorted(ext_counts.items(), key=lambda x: x[1], reverse=True)[:10]
        
        return {
            "total_files": len(files),
            "total_size_mb": round(total_size / (1024 * 1024), 2),
            "top_extensions": dict(top_extensions),
            "has_readme": any(f["name"].lower() == "readme.md" for f in files),
            "has_package_json": any(f["name"] == "package.json" for f in files),
            "has_requirements": any(f["name"] == "requirements.txt" for f in files),
            "has_dockerfile": any(f["name"].lower() == "dockerfile" for f in files),
        }
    
    def _detect_tech_stack(self, project_path: str, files: List[Dict]) -> Dict:
        """Detect technologies used in project"""
        detected = {
            "frontend": [],
            "backend": [],
            "database": [],
            "styling": [],
            "languages": [],
            "tools": [],
            "confidence": {}
        }
        
        # Read key files for detection
        content_cache = {}
        key_files = ["package.json", "requirements.txt", "Gemfile", "pom.xml", "go.mod", "Cargo.toml"]
        
        for f in files:
            if f["name"] in key_files or f["ext"] in ['.js', '.jsx', '.ts', '.tsx', '.py', '.php', '.rb']:
                filepath = os.path.join(project_path, f["path"])
                try:
                    if f["size"] < 500000:  # Only read files under 500KB
                        with open(filepath, 'r', errors='ignore') as file:
                            content_cache[f["path"]] = file.read()
                except:
                    pass
        
        # Check each tech pattern
        for tech, patterns in self.TECH_PATTERNS.items():
            matches = 0
            for content in content_cache.values():
                for pattern in patterns:
                    if pattern in content:
                        matches += 1
            
            if matches > 0:
                # Categorize
                if tech in ["react", "vue", "angular", "svelte", "next.js", "nuxt"]:
                    detected["frontend"].append(tech)
                elif tech in ["express", "django", "flask", "fastapi", "rails", "laravel", "spring"]:
                    detected["backend"].append(tech)
                elif tech in ["mongodb", "postgresql", "mysql", "sqlite", "redis", "supabase", "firebase"]:
                    detected["database"].append(tech)
                elif tech in ["tailwind", "bootstrap", "material-ui", "chakra"]:
                    detected["styling"].append(tech)
                elif tech in ["typescript", "python", "javascript", "php", "ruby", "java", "go", "rust"]:
                    detected["languages"].append(tech)
                else:
                    detected["tools"].append(tech)
                
                detected["confidence"][tech] = min(matches * 20, 100)
        
        return detected
    
    def _analyze_architecture(self, project_path: str, files: List[Dict]) -> Dict:
        """Analyze project architecture"""
        architecture = {
            "type": "unknown",
            "patterns": [],
            "entry_points": [],
            "api_routes": [],
            "components": []
        }
        
        # Detect architecture type
        dirs = set(f["path"].split('/')[0] for f in files if '/' in f["path"])
        
        if "frontend" in dirs and "backend" in dirs:
            architecture["type"] = "monorepo"
        elif "src" in dirs:
            if any("components" in f["path"] for f in files):
                architecture["type"] = "component-based"
            else:
                architecture["type"] = "standard"
        elif "app" in dirs or "pages" in dirs:
            architecture["type"] = "framework-based"
        elif "lib" in dirs or "pkg" in dirs:
            architecture["type"] = "library"
        
        # Detect patterns
        if any("controllers" in f["path"].lower() for f in files):
            architecture["patterns"].append("MVC")
        if any("services" in f["path"].lower() for f in files):
            architecture["patterns"].append("Service Layer")
        if any("repositories" in f["path"].lower() for f in files):
            architecture["patterns"].append("Repository Pattern")
        if any("hooks" in f["path"].lower() for f in files):
            architecture["patterns"].append("Custom Hooks")
        
        # Find entry points
        entry_candidates = ["index.js", "main.js", "app.js", "server.js", "index.ts", "main.ts", "app.py", "main.py"]
        for f in files:
            if f["name"] in entry_candidates:
                architecture["entry_points"].append(f["path"])
        
        # Count components
        architecture["components"] = [f["path"] for f in files if "component" in f["path"].lower() or f["ext"] in ['.jsx', '.tsx', '.vue', '.svelte']]
        
        return architecture
    
    def _analyze_structure(self, project_path: str, files: List[Dict]) -> Dict:
        """Analyze file structure organization"""
        structure = {
            "depth": 0,
            "organization": "unknown",
            "concerns": [],
            "suggestions": []
        }
        
        # Calculate max depth
        for f in files:
            depth = f["path"].count('/')
            structure["depth"] = max(structure["depth"], depth)
        
        # Check organization
        top_level = set(f["path"].split('/')[0] for f in files if '/' in f["path"])
        
        if "src" in top_level:
            structure["organization"] = "src-based"
        elif "app" in top_level:
            structure["organization"] = "app-based"
        elif "frontend" in top_level and "backend" in top_level:
            structure["organization"] = "separated"
        
        # Identify concerns
        if structure["depth"] > 6:
            structure["concerns"].append("Deep nesting (>6 levels) may indicate complex structure")
        
        if len(files) > 500:
            structure["concerns"].append("Large project with many files - consider splitting")
        
        # Check for common issues
        root_files = [f for f in files if '/' not in f["path"]]
        if len(root_files) > 15:
            structure["concerns"].append("Many files in root directory - consider organizing")
        
        return structure
    
    def _analyze_code_quality(self, project_path: str, files: List[Dict]) -> Dict:
        """Analyze code quality indicators"""
        quality = {
            "score": 100,
            "has_tests": False,
            "has_linting": False,
            "has_ci": False,
            "has_types": False,
            "documentation": "none",
            "issues": []
        }
        
        # Check for tests
        test_patterns = ["test", "spec", "__tests__", "tests"]
        quality["has_tests"] = any(any(p in f["path"].lower() for p in test_patterns) for f in files)
        if not quality["has_tests"]:
            quality["issues"].append("No test files found")
            quality["score"] -= 15
        
        # Check for linting
        lint_files = [".eslintrc", ".prettierrc", "pyproject.toml", ".flake8", "setup.cfg"]
        quality["has_linting"] = any(f["name"] in lint_files or ".eslint" in f["name"] for f in files)
        if not quality["has_linting"]:
            quality["issues"].append("No linting configuration found")
            quality["score"] -= 10
        
        # Check for CI
        quality["has_ci"] = any(".github/workflows" in f["path"] or "gitlab-ci" in f["name"] for f in files)
        if not quality["has_ci"]:
            quality["issues"].append("No CI/CD configuration found")
            quality["score"] -= 10
        
        # Check for TypeScript
        quality["has_types"] = any(f["ext"] in [".ts", ".tsx"] for f in files)
        
        # Check documentation
        has_readme = any(f["name"].lower() == "readme.md" for f in files)
        has_docs_folder = any("docs" in f["path"].lower() for f in files)
        
        if has_readme and has_docs_folder:
            quality["documentation"] = "comprehensive"
        elif has_readme:
            quality["documentation"] = "basic"
        else:
            quality["documentation"] = "none"
            quality["issues"].append("No README.md found")
            quality["score"] -= 10
        
        return quality
    
    def _security_audit(self, project_path: str, files: List[Dict]) -> Dict:
        """Perform security audit"""
        security = {
            "score": 100,
            "vulnerabilities": [],
            "warnings": [],
            "has_env_example": False,
            "has_gitignore": False
        }
        
        # Check for .env.example
        security["has_env_example"] = any(f["name"] == ".env.example" for f in files)
        
        # Check for .gitignore
        security["has_gitignore"] = any(f["name"] == ".gitignore" for f in files)
        if not security["has_gitignore"]:
            security["warnings"].append("No .gitignore file - sensitive files might be exposed")
            security["score"] -= 10
        
        # Scan files for security issues
        for f in files:
            if f["ext"] in ['.js', '.ts', '.jsx', '.tsx', '.py', '.php', '.env', '.json', '.yaml', '.yml']:
                filepath = os.path.join(project_path, f["path"])
                try:
                    if f["size"] < 100000:  # Only scan files under 100KB
                        with open(filepath, 'r', errors='ignore') as file:
                            content = file.read()
                            
                            for pattern, message in self.SECURITY_PATTERNS:
                                if re.search(pattern, content, re.IGNORECASE):
                                    security["vulnerabilities"].append({
                                        "file": f["path"],
                                        "issue": message,
                                        "severity": "high"
                                    })
                                    security["score"] -= 20
                except:
                    pass
        
        security["score"] = max(0, security["score"])
        return security
    
    def _analyze_performance(self, project_path: str, files: List[Dict]) -> Dict:
        """Analyze performance indicators"""
        performance = {
            "concerns": [],
            "suggestions": [],
            "large_files": [],
            "bundle_optimization": "unknown"
        }
        
        # Find large files
        for f in files:
            if f["size"] > 1024 * 1024:  # Over 1MB
                performance["large_files"].append({
                    "path": f["path"],
                    "size_mb": round(f["size"] / (1024 * 1024), 2)
                })
        
        if performance["large_files"]:
            performance["concerns"].append(f"Found {len(performance['large_files'])} files over 1MB")
        
        # Check for optimization
        has_compression = any("compression" in f["path"].lower() for f in files)
        has_cache_config = any("cache" in f["name"].lower() for f in files)
        
        if not has_compression:
            performance["suggestions"].append("Consider adding response compression")
        if not has_cache_config:
            performance["suggestions"].append("Consider implementing caching strategy")
        
        return performance
    
    def _generate_recommendations(self, analysis: Dict) -> List[Dict]:
        """Generate improvement recommendations"""
        recommendations = []
        
        # Based on code quality
        if not analysis["code_quality"]["has_tests"]:
            recommendations.append({
                "category": "Testing",
                "priority": "high",
                "title": "Add Unit Tests",
                "description": "No test files detected. Add unit tests to improve code reliability.",
                "effort": "medium"
            })
        
        if not analysis["code_quality"]["has_linting"]:
            recommendations.append({
                "category": "Code Quality",
                "priority": "medium",
                "title": "Set Up Linting",
                "description": "Add ESLint/Prettier or similar tools for consistent code style.",
                "effort": "low"
            })
        
        if not analysis["code_quality"]["has_ci"]:
            recommendations.append({
                "category": "DevOps",
                "priority": "medium",
                "title": "Add CI/CD Pipeline",
                "description": "Set up GitHub Actions or similar for automated testing and deployment.",
                "effort": "medium"
            })
        
        # Based on security
        if analysis["security"]["vulnerabilities"]:
            recommendations.append({
                "category": "Security",
                "priority": "critical",
                "title": "Fix Security Vulnerabilities",
                "description": f"Found {len(analysis['security']['vulnerabilities'])} potential security issues.",
                "effort": "high"
            })
        
        if not analysis["security"]["has_env_example"]:
            recommendations.append({
                "category": "Security",
                "priority": "medium",
                "title": "Add .env.example",
                "description": "Create .env.example file to document required environment variables.",
                "effort": "low"
            })
        
        # Based on tech stack
        if "typescript" not in analysis["tech_stack"]["languages"] and "javascript" in analysis["tech_stack"]["languages"]:
            recommendations.append({
                "category": "Code Quality",
                "priority": "low",
                "title": "Consider TypeScript Migration",
                "description": "TypeScript adds type safety and better IDE support.",
                "effort": "high"
            })
        
        # Based on documentation
        if analysis["code_quality"]["documentation"] == "none":
            recommendations.append({
                "category": "Documentation",
                "priority": "high",
                "title": "Add Documentation",
                "description": "Create README.md with project overview, setup instructions, and usage.",
                "effort": "low"
            })
        
        return recommendations
    
    def _generate_roadmap(self, analysis: Dict) -> List[Dict]:
        """Generate improvement roadmap"""
        roadmap = []
        
        # Phase 1: Critical
        phase1_items = []
        if analysis["security"]["vulnerabilities"]:
            phase1_items.append("Fix security vulnerabilities")
        if analysis["code_quality"]["documentation"] == "none":
            phase1_items.append("Add README documentation")
        
        if phase1_items:
            roadmap.append({
                "phase": 1,
                "name": "Critical Fixes",
                "timeframe": "Week 1",
                "items": phase1_items
            })
        
        # Phase 2: Foundation
        phase2_items = []
        if not analysis["code_quality"]["has_linting"]:
            phase2_items.append("Set up linting and formatting")
        if not analysis["security"]["has_gitignore"]:
            phase2_items.append("Add proper .gitignore")
        if not analysis["security"]["has_env_example"]:
            phase2_items.append("Create .env.example")
        
        if phase2_items:
            roadmap.append({
                "phase": 2,
                "name": "Foundation",
                "timeframe": "Week 2",
                "items": phase2_items
            })
        
        # Phase 3: Quality
        phase3_items = []
        if not analysis["code_quality"]["has_tests"]:
            phase3_items.append("Add unit tests")
        if not analysis["code_quality"]["has_ci"]:
            phase3_items.append("Set up CI/CD pipeline")
        
        if phase3_items:
            roadmap.append({
                "phase": 3,
                "name": "Quality Assurance",
                "timeframe": "Weeks 3-4",
                "items": phase3_items
            })
        
        # Phase 4: Optimization
        phase4_items = []
        if analysis["performance"]["concerns"]:
            phase4_items.append("Optimize performance")
        phase4_items.append("Implement monitoring")
        phase4_items.append("Add error tracking")
        
        roadmap.append({
            "phase": 4,
            "name": "Optimization",
            "timeframe": "Ongoing",
            "items": phase4_items
        })
        
        return roadmap


# Singleton
project_analyzer = ProjectAnalyzer()
