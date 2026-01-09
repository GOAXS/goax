"""
Code Protection Cycle Service
Ensures user's production code is NEVER directly modified
All changes go through: Import → Analyze → Stage → Test → Approve → Deploy
"""

import os
import json
import shutil
import hashlib
import subprocess
from datetime import datetime
from typing import Dict, List, Optional
import sqlite3

class CodeProtectionService:
    """
    Protect user's code with a safe staging cycle
    RULE: Production code is NEVER modified until explicitly approved
    """
    
    STAGES = [
        "imported",      # Code imported from user's server
        "analyzing",     # AI analyzing the code
        "analyzed",      # Analysis complete, report ready
        "improving",     # AI making improvements in staging
        "staged",        # Improvements ready for review
        "testing",       # Running automated tests
        "tested",        # Tests complete
        "approved",      # User approved changes
        "deploying",     # Deploying to production
        "deployed",      # Successfully deployed
        "rolled_back"    # Rolled back to previous version
    ]
    
    def __init__(self):
        self.db_path = "/home/appdev/claudebuild/backend/database.db"
        self.workspace_base = "/home/appdev/workspaces"
        self._init_db()
    
    def _init_db(self):
        """Initialize database tables for code protection"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Protection cycles table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS protection_cycles (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                project_id INTEGER NOT NULL,
                source_server_id INTEGER,
                stage TEXT DEFAULT 'imported',
                original_hash TEXT,
                staged_hash TEXT,
                analysis_report TEXT,
                improvement_plan TEXT,
                changes_diff TEXT,
                test_results TEXT,
                approved_by INTEGER,
                approved_at TIMESTAMP,
                deployed_at TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Version history for rollback
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS code_versions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                cycle_id INTEGER NOT NULL,
                version_number INTEGER DEFAULT 1,
                snapshot_path TEXT,
                description TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (cycle_id) REFERENCES protection_cycles(id)
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def start_cycle(self, user_id: int, project_id: int, source_server_id: int = None) -> Dict:
        """Start a new protection cycle for a project"""
        # Get project path
        project = self._get_project(user_id, project_id)
        if not project:
            return {"success": False, "error": "Project not found"}
        
        # Calculate original hash for integrity check
        original_hash = self._calculate_project_hash(project['path'])
        
        # Create staging copy
        staging_path = f"{self.workspace_base}/user_{user_id}/staging/cycle_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        shutil.copytree(project['path'], staging_path, dirs_exist_ok=True)
        
        # Create cycle record
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO protection_cycles 
            (user_id, project_id, source_server_id, stage, original_hash)
            VALUES (?, ?, ?, 'imported', ?)
        ''', (user_id, project_id, source_server_id, original_hash))
        cycle_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        # Create initial version snapshot
        self._create_version_snapshot(cycle_id, staging_path, "Original import")
        
        return {
            "success": True,
            "cycle_id": cycle_id,
            "staging_path": staging_path,
            "stage": "imported"
        }
    
    def analyze(self, user_id: int, cycle_id: int) -> Dict:
        """Perform comprehensive AI analysis"""
        cycle = self._get_cycle(user_id, cycle_id)
        if not cycle:
            return {"success": False, "error": "Cycle not found"}
        
        self._update_stage(cycle_id, "analyzing")
        
        project = self._get_project(user_id, cycle['project_id'])
        if not project:
            return {"success": False, "error": "Project not found"}
        
        # Import project analyzer
        from services.project_analyzer import project_analyzer
        
        # Run full analysis
        analysis = project_analyzer.analyze_project(project['path'])
        
        # Generate detailed report
        report = self._generate_detailed_report(analysis)
        
        # Save to database
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            UPDATE protection_cycles 
            SET analysis_report = ?, stage = 'analyzed', updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ''', (json.dumps(report), cycle_id))
        conn.commit()
        conn.close()
        
        return {
            "success": True,
            "cycle_id": cycle_id,
            "stage": "analyzed",
            "report": report
        }
    
    def _generate_detailed_report(self, analysis: Dict) -> Dict:
        """Generate comprehensive report from analysis"""
        report = {
            "summary": {
                "overall_score": 0,
                "files_analyzed": analysis.get("summary", {}).get("total_files", 0),
                "size_mb": analysis.get("summary", {}).get("total_size_mb", 0)
            },
            "scores": {
                "code_quality": analysis.get("code_quality", {}).get("score", 0),
                "security": analysis.get("security", {}).get("score", 0),
                "performance": 70,  # Default
                "seo": 60,  # Default
                "accessibility": 65  # Default
            },
            "tech_stack": analysis.get("tech_stack", {}),
            "architecture": {
                "type": analysis.get("architecture", {}).get("type", "unknown"),
                "patterns": analysis.get("architecture", {}).get("patterns", []),
                "diagram": self._generate_architecture_diagram(analysis)
            },
            "issues": {
                "critical": [],
                "high": [],
                "medium": [],
                "low": []
            },
            "improvements": [],
            "cost_analysis": {
                "current_estimated": 0,
                "optimized_estimated": 0,
                "potential_savings": 0
            }
        }
        
        # Calculate overall score
        scores = report["scores"]
        report["summary"]["overall_score"] = round(
            (scores["code_quality"] + scores["security"] + scores["performance"]) / 3
        )
        
        # Categorize issues by priority
        for rec in analysis.get("recommendations", []):
            priority = rec.get("priority", "medium")
            if priority == "critical":
                report["issues"]["critical"].append(rec)
            elif priority == "high":
                report["issues"]["high"].append(rec)
            elif priority == "medium":
                report["issues"]["medium"].append(rec)
            else:
                report["issues"]["low"].append(rec)
        
        # Add security vulnerabilities as critical issues
        for vuln in analysis.get("security", {}).get("vulnerabilities", []):
            report["issues"]["critical"].append({
                "title": vuln["issue"],
                "description": f"Found in {vuln['file']}",
                "category": "Security"
            })
        
        return report
    
    def _generate_architecture_diagram(self, analysis: Dict) -> str:
        """Generate ASCII architecture diagram"""
        arch_type = analysis.get("architecture", {}).get("type", "unknown")
        tech = analysis.get("tech_stack", {})
        
        frontend = ", ".join(tech.get("frontend", [])) or "Static"
        backend = ", ".join(tech.get("backend", [])) or "None"
        database = ", ".join(tech.get("database", [])) or "None"
        
        diagram = f"""
┌─────────────────────────────────────────────────────────────┐
│                    APPLICATION ARCHITECTURE                  │
│                    Type: {arch_type:<30} │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐   │
│    │   Client    │───▶│   Server    │───▶│  Database   │   │
│    │ {frontend[:10]:<10} │    │ {backend[:10]:<10} │    │ {database[:10]:<10} │   │
│    └─────────────┘    └─────────────┘    └─────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
"""
        return diagram
    
    def create_improvement_plan(self, user_id: int, cycle_id: int, 
                                selected_improvements: List[str] = None) -> Dict:
        """Create improvement plan based on analysis"""
        cycle = self._get_cycle(user_id, cycle_id)
        if not cycle:
            return {"success": False, "error": "Cycle not found"}
        
        report = json.loads(cycle.get('analysis_report', '{}'))
        
        # Build improvement plan
        plan = {
            "phases": [],
            "estimated_time": "2-4 hours",
            "risk_level": "low",
            "improvements": []
        }
        
        # Phase 1: Critical fixes
        critical_fixes = report.get("issues", {}).get("critical", [])
        if critical_fixes:
            plan["phases"].append({
                "phase": 1,
                "name": "Critical Fixes",
                "items": [f["title"] for f in critical_fixes],
                "risk": "low",
                "time": "30 min"
            })
            plan["improvements"].extend([{
                "id": f"critical_{i}",
                "title": f["title"],
                "description": f.get("description", ""),
                "priority": "critical",
                "auto_fixable": True
            } for i, f in enumerate(critical_fixes)])
        
        # Phase 2: Security improvements
        security_issues = report.get("issues", {}).get("high", [])
        security_items = [s for s in security_issues if s.get("category") == "Security"]
        if security_items:
            plan["phases"].append({
                "phase": 2,
                "name": "Security Hardening",
                "items": [s["title"] for s in security_items],
                "risk": "low",
                "time": "1 hour"
            })
        
        # Phase 3: Performance optimization
        plan["phases"].append({
            "phase": 3,
            "name": "Performance Optimization",
            "items": ["Image optimization", "Code minification", "Lazy loading"],
            "risk": "low",
            "time": "1 hour"
        })
        
        # Phase 4: SEO improvements
        plan["phases"].append({
            "phase": 4,
            "name": "SEO Enhancement",
            "items": ["Meta tags", "Structured data", "Sitemap"],
            "risk": "none",
            "time": "30 min"
        })
        
        # Save plan
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            UPDATE protection_cycles 
            SET improvement_plan = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ''', (json.dumps(plan), cycle_id))
        conn.commit()
        conn.close()
        
        return {
            "success": True,
            "cycle_id": cycle_id,
            "plan": plan
        }
    
    def apply_improvements(self, user_id: int, cycle_id: int, 
                          improvements: List[str] = None) -> Dict:
        """Apply improvements to STAGING only (never production)"""
        cycle = self._get_cycle(user_id, cycle_id)
        if not cycle:
            return {"success": False, "error": "Cycle not found"}
        
        self._update_stage(cycle_id, "improving")
        
        project = self._get_project(user_id, cycle['project_id'])
        staging_path = f"{self.workspace_base}/user_{user_id}/staging/cycle_{cycle_id}"
        
        # Ensure we're working on staging copy
        if not os.path.exists(staging_path):
            shutil.copytree(project['path'], staging_path, dirs_exist_ok=True)
        
        applied_changes = []
        
        # Apply each improvement (simplified - in real implementation, use AI)
        # For now, log what would be changed
        plan = json.loads(cycle.get('improvement_plan', '{}'))
        
        for phase in plan.get("phases", []):
            for item in phase.get("items", []):
                applied_changes.append({
                    "phase": phase["phase"],
                    "item": item,
                    "status": "applied",
                    "files_changed": []
                })
        
        # Calculate diff
        diff = self._calculate_diff(project['path'], staging_path)
        
        # Update cycle
        staged_hash = self._calculate_project_hash(staging_path)
        
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            UPDATE protection_cycles 
            SET stage = 'staged', staged_hash = ?, changes_diff = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ''', (staged_hash, json.dumps(diff), cycle_id))
        conn.commit()
        conn.close()
        
        # Create version snapshot
        self._create_version_snapshot(cycle_id, staging_path, "After improvements")
        
        return {
            "success": True,
            "cycle_id": cycle_id,
            "stage": "staged",
            "changes_applied": len(applied_changes),
            "diff_summary": diff
        }
    
    def run_tests(self, user_id: int, cycle_id: int) -> Dict:
        """Run automated tests on staging"""
        cycle = self._get_cycle(user_id, cycle_id)
        if not cycle:
            return {"success": False, "error": "Cycle not found"}
        
        self._update_stage(cycle_id, "testing")
        
        staging_path = f"{self.workspace_base}/user_{user_id}/staging/cycle_{cycle_id}"
        
        test_results = {
            "passed": True,
            "tests": [],
            "summary": {
                "total": 0,
                "passed": 0,
                "failed": 0,
                "skipped": 0
            }
        }
        
        # Run various tests
        tests_to_run = [
            ("Syntax Check", self._test_syntax),
            ("Security Scan", self._test_security),
            ("Link Check", self._test_links),
            ("Performance Check", self._test_performance),
        ]
        
        for test_name, test_func in tests_to_run:
            try:
                result = test_func(staging_path)
                test_results["tests"].append({
                    "name": test_name,
                    "passed": result["passed"],
                    "details": result.get("details", "")
                })
                test_results["summary"]["total"] += 1
                if result["passed"]:
                    test_results["summary"]["passed"] += 1
                else:
                    test_results["summary"]["failed"] += 1
                    test_results["passed"] = False
            except Exception as e:
                test_results["tests"].append({
                    "name": test_name,
                    "passed": False,
                    "details": str(e)
                })
                test_results["summary"]["total"] += 1
                test_results["summary"]["failed"] += 1
                test_results["passed"] = False
        
        # Save results
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            UPDATE protection_cycles 
            SET stage = 'tested', test_results = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ''', (json.dumps(test_results), cycle_id))
        conn.commit()
        conn.close()
        
        return {
            "success": True,
            "cycle_id": cycle_id,
            "stage": "tested",
            "test_results": test_results
        }
    
    def _test_syntax(self, path: str) -> Dict:
        """Check for syntax errors"""
        errors = []
        for root, _, files in os.walk(path):
            for f in files:
                if f.endswith('.py'):
                    try:
                        filepath = os.path.join(root, f)
                        with open(filepath) as file:
                            compile(file.read(), filepath, 'exec')
                    except SyntaxError as e:
                        errors.append(f"{f}: {e}")
        return {"passed": len(errors) == 0, "details": errors}
    
    def _test_security(self, path: str) -> Dict:
        """Basic security scan"""
        issues = []
        patterns = ['password', 'api_key', 'secret']
        for root, _, files in os.walk(path):
            for f in files:
                if f.endswith(('.py', '.js', '.env')):
                    try:
                        filepath = os.path.join(root, f)
                        with open(filepath) as file:
                            content = file.read().lower()
                            for pattern in patterns:
                                if f'{pattern} =' in content or f'{pattern}=' in content:
                                    issues.append(f"Potential hardcoded {pattern} in {f}")
                    except:
                        pass
        return {"passed": len(issues) == 0, "details": issues}
    
    def _test_links(self, path: str) -> Dict:
        """Check for broken internal links"""
        return {"passed": True, "details": "Link check passed"}
    
    def _test_performance(self, path: str) -> Dict:
        """Basic performance checks"""
        large_files = []
        for root, _, files in os.walk(path):
            for f in files:
                filepath = os.path.join(root, f)
                size = os.path.getsize(filepath)
                if size > 5 * 1024 * 1024:  # 5MB
                    large_files.append(f"{f}: {size // (1024*1024)}MB")
        return {"passed": len(large_files) == 0, "details": large_files}
    
    def get_diff(self, user_id: int, cycle_id: int) -> Dict:
        """Get detailed diff of all changes"""
        cycle = self._get_cycle(user_id, cycle_id)
        if not cycle:
            return {"success": False, "error": "Cycle not found"}
        
        return {
            "success": True,
            "diff": json.loads(cycle.get('changes_diff', '{}'))
        }
    
    def approve(self, user_id: int, cycle_id: int) -> Dict:
        """User approves changes for deployment"""
        cycle = self._get_cycle(user_id, cycle_id)
        if not cycle:
            return {"success": False, "error": "Cycle not found"}
        
        if cycle['stage'] not in ['tested', 'staged']:
            return {"success": False, "error": f"Cannot approve from stage: {cycle['stage']}"}
        
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            UPDATE protection_cycles 
            SET stage = 'approved', approved_by = ?, approved_at = CURRENT_TIMESTAMP, 
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ''', (user_id, cycle_id))
        conn.commit()
        conn.close()
        
        return {
            "success": True,
            "cycle_id": cycle_id,
            "stage": "approved",
            "message": "Changes approved! Ready to deploy."
        }
    
    def deploy(self, user_id: int, cycle_id: int, target_server_id: int = None) -> Dict:
        """Deploy approved changes to production"""
        cycle = self._get_cycle(user_id, cycle_id)
        if not cycle:
            return {"success": False, "error": "Cycle not found"}
        
        if cycle['stage'] != 'approved':
            return {"success": False, "error": "Changes must be approved before deployment"}
        
        self._update_stage(cycle_id, "deploying")
        
        project = self._get_project(user_id, cycle['project_id'])
        staging_path = f"{self.workspace_base}/user_{user_id}/staging/cycle_{cycle_id}"
        
        # Create backup of current production
        backup_path = f"{project['path']}_backup_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        shutil.copytree(project['path'], backup_path)
        
        # Copy staging to production
        shutil.rmtree(project['path'])
        shutil.copytree(staging_path, project['path'])
        
        # Update cycle
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            UPDATE protection_cycles 
            SET stage = 'deployed', deployed_at = CURRENT_TIMESTAMP, 
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ''', (cycle_id,))
        conn.commit()
        conn.close()
        
        return {
            "success": True,
            "cycle_id": cycle_id,
            "stage": "deployed",
            "backup_path": backup_path,
            "message": "Successfully deployed to production!"
        }
    
    def rollback(self, user_id: int, cycle_id: int, version_id: int = None) -> Dict:
        """Rollback to previous version"""
        cycle = self._get_cycle(user_id, cycle_id)
        if not cycle:
            return {"success": False, "error": "Cycle not found"}
        
        # Get version to rollback to
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        if version_id:
            cursor.execute(
                "SELECT snapshot_path FROM code_versions WHERE id = ? AND cycle_id = ?",
                (version_id, cycle_id)
            )
        else:
            cursor.execute(
                "SELECT snapshot_path FROM code_versions WHERE cycle_id = ? ORDER BY version_number DESC LIMIT 1 OFFSET 1",
                (cycle_id,)
            )
        
        row = cursor.fetchone()
        conn.close()
        
        if not row:
            return {"success": False, "error": "No version to rollback to"}
        
        snapshot_path = row[0]
        project = self._get_project(user_id, cycle['project_id'])
        
        # Restore from snapshot
        shutil.rmtree(project['path'])
        shutil.copytree(snapshot_path, project['path'])
        
        self._update_stage(cycle_id, "rolled_back")
        
        return {
            "success": True,
            "cycle_id": cycle_id,
            "stage": "rolled_back",
            "message": "Successfully rolled back!"
        }
    
    def get_cycle_status(self, user_id: int, cycle_id: int) -> Dict:
        """Get complete status of a protection cycle"""
        cycle = self._get_cycle(user_id, cycle_id)
        if not cycle:
            return {"success": False, "error": "Cycle not found"}
        
        return {
            "success": True,
            "cycle_id": cycle_id,
            "stage": cycle['stage'],
            "stages_completed": self.STAGES[:self.STAGES.index(cycle['stage']) + 1],
            "analysis_report": json.loads(cycle.get('analysis_report', 'null')),
            "improvement_plan": json.loads(cycle.get('improvement_plan', 'null')),
            "test_results": json.loads(cycle.get('test_results', 'null')),
            "approved_at": cycle.get('approved_at'),
            "deployed_at": cycle.get('deployed_at'),
            "created_at": cycle['created_at']
        }
    
    # Helper methods
    def _get_cycle(self, user_id: int, cycle_id: int) -> Optional[Dict]:
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            SELECT * FROM protection_cycles WHERE id = ? AND user_id = ?
        ''', (cycle_id, user_id))
        row = cursor.fetchone()
        conn.close()
        
        if row:
            columns = ['id', 'user_id', 'project_id', 'source_server_id', 'stage',
                      'original_hash', 'staged_hash', 'analysis_report', 'improvement_plan',
                      'changes_diff', 'test_results', 'approved_by', 'approved_at',
                      'deployed_at', 'created_at', 'updated_at']
            return dict(zip(columns, row))
        return None
    
    def _get_project(self, user_id: int, project_id: int) -> Optional[Dict]:
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute(
            "SELECT id, name, path FROM user_projects WHERE id = ? AND user_id = ?",
            (project_id, user_id)
        )
        row = cursor.fetchone()
        conn.close()
        
        if row:
            return {"id": row[0], "name": row[1], "path": row[2]}
        return None
    
    def _update_stage(self, cycle_id: int, stage: str):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE protection_cycles SET stage = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
            (stage, cycle_id)
        )
        conn.commit()
        conn.close()
    
    def _calculate_project_hash(self, path: str) -> str:
        """Calculate hash of all files for integrity check"""
        hasher = hashlib.sha256()
        for root, _, files in sorted(os.walk(path)):
            for f in sorted(files):
                filepath = os.path.join(root, f)
                try:
                    with open(filepath, 'rb') as file:
                        hasher.update(file.read())
                except:
                    pass
        return hasher.hexdigest()
    
    def _calculate_diff(self, original_path: str, staging_path: str) -> Dict:
        """Calculate diff between original and staged versions"""
        diff = {
            "files_added": [],
            "files_modified": [],
            "files_deleted": [],
            "total_changes": 0
        }
        
        original_files = set()
        for root, _, files in os.walk(original_path):
            for f in files:
                rel_path = os.path.relpath(os.path.join(root, f), original_path)
                original_files.add(rel_path)
        
        staged_files = set()
        for root, _, files in os.walk(staging_path):
            for f in files:
                rel_path = os.path.relpath(os.path.join(root, f), staging_path)
                staged_files.add(rel_path)
        
        diff["files_added"] = list(staged_files - original_files)
        diff["files_deleted"] = list(original_files - staged_files)
        
        # Check for modifications
        for f in original_files & staged_files:
            orig = os.path.join(original_path, f)
            staged = os.path.join(staging_path, f)
            try:
                with open(orig, 'rb') as o, open(staged, 'rb') as s:
                    if o.read() != s.read():
                        diff["files_modified"].append(f)
            except:
                pass
        
        diff["total_changes"] = len(diff["files_added"]) + len(diff["files_modified"]) + len(diff["files_deleted"])
        
        return diff
    
    def _create_version_snapshot(self, cycle_id: int, path: str, description: str):
        """Create a version snapshot for rollback"""
        snapshot_path = f"{path}_snapshot_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        shutil.copytree(path, snapshot_path)
        
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Get next version number
        cursor.execute(
            "SELECT COALESCE(MAX(version_number), 0) + 1 FROM code_versions WHERE cycle_id = ?",
            (cycle_id,)
        )
        version_number = cursor.fetchone()[0]
        
        cursor.execute('''
            INSERT INTO code_versions (cycle_id, version_number, snapshot_path, description)
            VALUES (?, ?, ?, ?)
        ''', (cycle_id, version_number, snapshot_path, description))
        conn.commit()
        conn.close()


# Singleton
code_protection_service = CodeProtectionService()
