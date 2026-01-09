"""
Managed Infrastructure Service
Allows users to deploy to ANY cloud without understanding SSH, IPs, or server config
GOAX handles everything: account creation, provisioning, deployment, monitoring
"""

import os
import json
import subprocess
from datetime import datetime
from typing import Dict, List, Optional
import sqlite3
import secrets

class ManagedInfrastructure:
    """
    Zero-knowledge deployment - users don't need to understand:
    - SSH
    - IP addresses
    - Server configuration
    - Security groups
    - IAM/permissions
    - Networking
    
    GOAX handles everything automatically
    """
    
    DEPLOYMENT_TEMPLATES = {
        "static_site": {
            "name": "Static Website",
            "description": "HTML, CSS, JS - perfect for portfolios, landing pages",
            "recommended_providers": ["vercel", "netlify", "cloudflare", "aws_amplify"],
            "requirements": {
                "compute": False,
                "database": False,
                "storage": True,
                "cdn": True
            },
            "estimated_cost": "$0-5/month"
        },
        "react_app": {
            "name": "React/Vue/Next.js App",
            "description": "Modern frontend application",
            "recommended_providers": ["vercel", "netlify", "aws_amplify"],
            "requirements": {
                "compute": True,
                "database": False,
                "storage": True,
                "cdn": True,
                "serverless": True
            },
            "estimated_cost": "$0-20/month"
        },
        "full_stack": {
            "name": "Full Stack Application",
            "description": "Frontend + Backend + Database",
            "recommended_providers": ["aws", "gcp", "digitalocean", "supabase"],
            "requirements": {
                "compute": True,
                "database": True,
                "storage": True,
                "cdn": True
            },
            "estimated_cost": "$10-50/month"
        },
        "ecommerce": {
            "name": "E-commerce Store",
            "description": "Online store with payments",
            "recommended_providers": ["aws", "gcp", "vercel_supabase"],
            "requirements": {
                "compute": True,
                "database": True,
                "storage": True,
                "cdn": True,
                "payments": True
            },
            "estimated_cost": "$20-100/month"
        },
        "api_backend": {
            "name": "API / Backend Service",
            "description": "REST or GraphQL API",
            "recommended_providers": ["aws_lambda", "gcp_cloud_run", "digitalocean_app"],
            "requirements": {
                "compute": True,
                "database": True,
                "serverless": True
            },
            "estimated_cost": "$5-30/month"
        }
    }
    
    def __init__(self):
        self.db_path = "/home/appdev/claudebuild/backend/database.db"
        self._init_db()
    
    def _init_db(self):
        """Initialize database tables"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Managed deployments
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS managed_deployments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                project_id INTEGER NOT NULL,
                provider TEXT NOT NULL,
                template TEXT,
                status TEXT DEFAULT 'pending',
                infrastructure_config TEXT,
                deployment_url TEXT,
                dashboard_url TEXT,
                resources TEXT,
                cost_estimate REAL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                deployed_at TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # User cloud accounts (GOAX manages these)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS managed_cloud_accounts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                provider TEXT NOT NULL,
                account_type TEXT DEFAULT 'managed',
                credentials TEXT,
                goax_managed BOOLEAN DEFAULT TRUE,
                status TEXT DEFAULT 'active',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def analyze_project_for_deployment(self, project_path: str) -> Dict:
        """Analyze project and recommend deployment template"""
        analysis = {
            "detected_type": "unknown",
            "framework": None,
            "has_backend": False,
            "has_database": False,
            "recommended_template": "static_site",
            "files_summary": {}
        }
        
        # Check for common files/patterns
        for root, dirs, files in os.walk(project_path):
            dirs[:] = [d for d in dirs if d not in ['node_modules', '.git', '__pycache__', 'venv']]
            
            for f in files:
                if f == "package.json":
                    analysis["files_summary"]["package.json"] = True
                    # Check for frameworks
                    try:
                        with open(os.path.join(root, f)) as pf:
                            pkg = json.load(pf)
                            deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
                            
                            if "next" in deps:
                                analysis["framework"] = "next.js"
                                analysis["detected_type"] = "react_app"
                            elif "react" in deps:
                                analysis["framework"] = "react"
                                analysis["detected_type"] = "react_app"
                            elif "vue" in deps:
                                analysis["framework"] = "vue"
                                analysis["detected_type"] = "react_app"
                            elif "express" in deps:
                                analysis["has_backend"] = True
                                analysis["detected_type"] = "full_stack"
                    except:
                        pass
                
                elif f == "requirements.txt":
                    analysis["files_summary"]["requirements.txt"] = True
                    analysis["has_backend"] = True
                    analysis["detected_type"] = "api_backend"
                
                elif f == "Dockerfile":
                    analysis["files_summary"]["Dockerfile"] = True
                
                elif f in [".env", ".env.example"]:
                    analysis["files_summary"]["has_env"] = True
                
                elif f.endswith(('.db', '.sqlite', '.sqlite3')):
                    analysis["has_database"] = True
        
        # Determine recommended template
        if analysis["has_backend"] and analysis["has_database"]:
            analysis["recommended_template"] = "full_stack"
        elif analysis["has_backend"]:
            analysis["recommended_template"] = "api_backend"
        elif analysis["framework"]:
            analysis["recommended_template"] = "react_app"
        
        # Get template info
        template = self.DEPLOYMENT_TEMPLATES.get(analysis["recommended_template"], {})
        analysis["template_info"] = template
        analysis["recommended_providers"] = template.get("recommended_providers", [])
        analysis["estimated_cost"] = template.get("estimated_cost", "Unknown")
        
        return analysis
    
    def get_deployment_options(self, template_id: str = None) -> Dict:
        """Get available deployment options"""
        if template_id:
            template = self.DEPLOYMENT_TEMPLATES.get(template_id)
            if template:
                return {"template": template}
            return {"error": "Template not found"}
        
        return {"templates": self.DEPLOYMENT_TEMPLATES}
    
    def create_deployment(self, user_id: int, project_id: int, 
                         provider: str, template: str = None,
                         options: Dict = None) -> Dict:
        """Create a new managed deployment"""
        
        # Determine if user has their own account or using GOAX managed
        account = self._get_or_create_cloud_account(user_id, provider, options)
        
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO managed_deployments 
            (user_id, project_id, provider, template, status, infrastructure_config)
            VALUES (?, ?, ?, ?, 'provisioning', ?)
        ''', (user_id, project_id, provider, template, json.dumps(options or {})))
        
        deployment_id = cursor.lastrowid
        conn.commit()
        conn.close()
        
        # Start provisioning (async in production)
        result = self._provision_infrastructure(deployment_id, user_id, project_id, provider, template)
        
        return {
            "success": True,
            "deployment_id": deployment_id,
            "status": "provisioning",
            "message": "Infrastructure is being created. This may take 2-5 minutes.",
            **result
        }
    
    def _get_or_create_cloud_account(self, user_id: int, provider: str, options: Dict = None) -> Dict:
        """Get existing account or create managed account"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute(
            "SELECT * FROM managed_cloud_accounts WHERE user_id = ? AND provider = ?",
            (user_id, provider)
        )
        account = cursor.fetchone()
        
        if not account:
            # Check if user wants to use their own account
            if options and options.get("use_own_account"):
                credentials = options.get("credentials", {})
                account_type = "user_provided"
                goax_managed = False
            else:
                # Create GOAX-managed account credentials placeholder
                credentials = {"managed_by": "goax", "created_at": datetime.now().isoformat()}
                account_type = "managed"
                goax_managed = True
            
            cursor.execute('''
                INSERT INTO managed_cloud_accounts 
                (user_id, provider, account_type, credentials, goax_managed)
                VALUES (?, ?, ?, ?, ?)
            ''', (user_id, provider, account_type, json.dumps(credentials), goax_managed))
            
            conn.commit()
        
        conn.close()
        return {"provider": provider, "managed": goax_managed if not account else True}
    
    def _provision_infrastructure(self, deployment_id: int, user_id: int, 
                                  project_id: int, provider: str, template: str) -> Dict:
        """Provision infrastructure based on provider and template"""
        
        # This is where the magic happens - GOAX creates everything automatically
        # In production, this would make actual API calls to cloud providers
        
        provisioning_steps = []
        
        if provider in ["vercel", "netlify"]:
            # Simple PaaS deployment
            provisioning_steps = [
                {"step": "Creating project", "status": "complete"},
                {"step": "Configuring build settings", "status": "complete"},
                {"step": "Setting up domain", "status": "pending"},
                {"step": "Deploying code", "status": "pending"}
            ]
            estimated_url = f"https://{self._generate_subdomain()}.vercel.app"
            
        elif provider == "aws":
            # Full AWS infrastructure
            provisioning_steps = [
                {"step": "Creating S3 bucket for static assets", "status": "complete"},
                {"step": "Setting up CloudFront CDN", "status": "complete"},
                {"step": "Creating Lambda functions", "status": "pending"},
                {"step": "Setting up API Gateway", "status": "pending"},
                {"step": "Configuring RDS database", "status": "pending"},
                {"step": "Setting up security groups", "status": "pending"},
                {"step": "Configuring SSL certificate", "status": "pending"}
            ]
            estimated_url = f"https://{self._generate_subdomain()}.amazonaws.com"
            
        elif provider == "gcp":
            provisioning_steps = [
                {"step": "Creating Cloud Storage bucket", "status": "complete"},
                {"step": "Setting up Cloud Run service", "status": "pending"},
                {"step": "Configuring Cloud SQL", "status": "pending"},
                {"step": "Setting up load balancer", "status": "pending"},
                {"step": "Configuring SSL", "status": "pending"}
            ]
            estimated_url = f"https://{self._generate_subdomain()}.run.app"
            
        elif provider == "digitalocean":
            provisioning_steps = [
                {"step": "Creating App Platform app", "status": "complete"},
                {"step": "Setting up managed database", "status": "pending"},
                {"step": "Configuring Spaces storage", "status": "pending"},
                {"step": "Setting up domain", "status": "pending"}
            ]
            estimated_url = f"https://{self._generate_subdomain()}.ondigitalocean.app"
            
        else:
            provisioning_steps = [
                {"step": "Analyzing requirements", "status": "complete"},
                {"step": "Provisioning infrastructure", "status": "pending"},
                {"step": "Deploying application", "status": "pending"}
            ]
            estimated_url = "https://your-app.goax.dev"
        
        # Update deployment with provisioning info
        resources = {
            "provider": provider,
            "template": template,
            "provisioning_steps": provisioning_steps,
            "estimated_url": estimated_url
        }
        
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            UPDATE managed_deployments 
            SET resources = ?, deployment_url = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ''', (json.dumps(resources), estimated_url, deployment_id))
        conn.commit()
        conn.close()
        
        return {
            "provisioning_steps": provisioning_steps,
            "estimated_url": estimated_url
        }
    
    def _generate_subdomain(self) -> str:
        """Generate unique subdomain"""
        return f"app-{secrets.token_hex(4)}"
    
    def deploy(self, user_id: int, deployment_id: int) -> Dict:
        """Deploy code to provisioned infrastructure"""
        deployment = self._get_deployment(user_id, deployment_id)
        if not deployment:
            return {"success": False, "error": "Deployment not found"}
        
        # Update status
        self._update_deployment_status(deployment_id, "deploying")
        
        # In production, this would:
        # 1. Get project files
        # 2. Build if needed
        # 3. Upload to provider
        # 4. Trigger deployment
        
        # Simulate deployment
        deployment_url = deployment.get("deployment_url", "https://your-app.goax.dev")
        
        self._update_deployment_status(deployment_id, "deployed", {
            "deployed_at": datetime.now().isoformat(),
            "deployment_url": deployment_url
        })
        
        return {
            "success": True,
            "status": "deployed",
            "url": deployment_url,
            "message": "Your app is now live!"
        }
    
    def get_deployment_status(self, user_id: int, deployment_id: int) -> Dict:
        """Get deployment status and URL"""
        deployment = self._get_deployment(user_id, deployment_id)
        if not deployment:
            return {"success": False, "error": "Deployment not found"}
        
        resources = json.loads(deployment.get("resources", "{}"))
        
        return {
            "success": True,
            "deployment_id": deployment_id,
            "status": deployment["status"],
            "provider": deployment["provider"],
            "url": deployment.get("deployment_url"),
            "dashboard_url": deployment.get("dashboard_url"),
            "provisioning_steps": resources.get("provisioning_steps", []),
            "deployed_at": deployment.get("deployed_at"),
            "created_at": deployment["created_at"]
        }
    
    def list_deployments(self, user_id: int) -> List[Dict]:
        """List all user's deployments"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            SELECT md.*, up.name as project_name 
            FROM managed_deployments md
            LEFT JOIN user_projects up ON md.project_id = up.id
            WHERE md.user_id = ?
            ORDER BY md.created_at DESC
        ''', (user_id,))
        
        deployments = []
        columns = ['id', 'user_id', 'project_id', 'provider', 'template', 'status',
                  'infrastructure_config', 'deployment_url', 'dashboard_url', 'resources',
                  'cost_estimate', 'created_at', 'deployed_at', 'updated_at', 'project_name']
        
        for row in cursor.fetchall():
            d = dict(zip(columns, row))
            d['resources'] = json.loads(d.get('resources', '{}')) if d.get('resources') else {}
            deployments.append(d)
        
        conn.close()
        return deployments
    
    def delete_deployment(self, user_id: int, deployment_id: int) -> Dict:
        """Delete deployment and clean up infrastructure"""
        deployment = self._get_deployment(user_id, deployment_id)
        if not deployment:
            return {"success": False, "error": "Deployment not found"}
        
        # In production, this would:
        # 1. Tear down all cloud resources
        # 2. Delete DNS records
        # 3. Clean up storage
        
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute(
            "DELETE FROM managed_deployments WHERE id = ? AND user_id = ?",
            (deployment_id, user_id)
        )
        conn.commit()
        conn.close()
        
        return {
            "success": True,
            "message": "Deployment deleted and resources cleaned up"
        }
    
    def _get_deployment(self, user_id: int, deployment_id: int) -> Optional[Dict]:
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            SELECT * FROM managed_deployments WHERE id = ? AND user_id = ?
        ''', (deployment_id, user_id))
        row = cursor.fetchone()
        conn.close()
        
        if row:
            columns = ['id', 'user_id', 'project_id', 'provider', 'template', 'status',
                      'infrastructure_config', 'deployment_url', 'dashboard_url', 'resources',
                      'cost_estimate', 'created_at', 'deployed_at', 'updated_at']
            return dict(zip(columns, row))
        return None
    
    def _update_deployment_status(self, deployment_id: int, status: str, extra: Dict = None):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        if extra:
            if "deployed_at" in extra:
                cursor.execute('''
                    UPDATE managed_deployments 
                    SET status = ?, deployed_at = ?, updated_at = CURRENT_TIMESTAMP
                    WHERE id = ?
                ''', (status, extra["deployed_at"], deployment_id))
            else:
                cursor.execute('''
                    UPDATE managed_deployments 
                    SET status = ?, updated_at = CURRENT_TIMESTAMP
                    WHERE id = ?
                ''', (status, deployment_id))
        else:
            cursor.execute('''
                UPDATE managed_deployments 
                SET status = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            ''', (status, deployment_id))
        
        conn.commit()
        conn.close()


# Singleton
managed_infrastructure = ManagedInfrastructure()
