import os
import subprocess
import json

class CloudDeployer:
    def __init__(self):
        self.project_root = "/home/appdev/claudebuild"
    
    async def deploy_to_vercel(self, user_token: str):
        """Deploy frontend to Vercel"""
        steps = []
        
        # Step 1: Install Vercel CLI
        steps.append("📦 Installing Vercel CLI...")
        subprocess.run(['npm', 'install', '-g', 'vercel'], cwd=self.project_root)
        
        # Step 2: Deploy
        steps.append("🚀 Deploying to Vercel...")
        result = subprocess.run(
            ['vercel', '--token', user_token, '--prod', '--yes'],
            cwd=f"{self.project_root}/frontend",
            capture_output=True,
            text=True
        )
        
        # Extract URL
        url = result.stdout.strip().split('\n')[-1] if result.returncode == 0 else None
        
        return {
            "status": "success" if url else "error",
            "steps": steps,
            "url": url,
            "message": f"✅ Deployed to {url}" if url else "❌ Deployment failed"
        }
    
    async def deploy_to_railway(self, user_token: str):
        """Deploy full-stack to Railway"""
        steps = []
        
        steps.append("🚂 Deploying to Railway...")
        
        # Create railway.json config
        config = {
            "build": {
                "builder": "NIXPACKS"
            },
            "deploy": {
                "startCommand": "pm2 start all",
                "restartPolicyType": "ON_FAILURE"
            }
        }
        
        with open(f"{self.project_root}/railway.json", 'w') as f:
            json.dump(config, f)
        
        # Deploy using Railway CLI
        result = subprocess.run(
            ['railway', 'up', '--service', 'goax'],
            cwd=self.project_root,
            capture_output=True,
            text=True,
            env={**os.environ, 'RAILWAY_TOKEN': user_token}
        )
        
        return {
            "status": "success" if result.returncode == 0 else "error",
            "steps": steps,
            "message": "✅ Deployed to Railway" if result.returncode == 0 else "❌ Deployment failed"
        }
    
    async def setup_github_actions(self):
        """Create GitHub Actions workflow for auto-deploy"""
        
        workflow = """name: GOAX Auto Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
    
    - name: Setup Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.11'
    
    - name: Install dependencies
      run: |
        cd frontend && npm install
        cd ../backend && pip install -r requirements.txt
    
    - name: Build frontend
      run: cd frontend && npm run build
    
    - name: Deploy to Vercel
      env:
        VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
      run: |
        npm install -g vercel
        cd frontend && vercel --token $VERCEL_TOKEN --prod --yes
    
    - name: Deploy backend to Railway
      env:
        RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
      run: |
        npm install -g @railway/cli
        railway up --service goax-backend
"""
        
        # Create .github/workflows directory
        workflow_dir = f"{self.project_root}/.github/workflows"
        os.makedirs(workflow_dir, exist_ok=True)
        
        # Write workflow file
        with open(f"{workflow_dir}/deploy.yml", 'w') as f:
            f.write(workflow)
        
        return {
            "status": "success",
            "message": "✅ GitHub Actions workflow created",
            "path": f"{workflow_dir}/deploy.yml"
        }
    
    async def setup_database_cloud(self, provider: str):
        """Set up cloud database (PostgreSQL)"""
        
        if provider == "railway":
            # Railway provides PostgreSQL automatically
            return {
                "status": "success",
                "message": "✅ Railway PostgreSQL will be provisioned automatically",
                "instructions": "Add DATABASE_URL environment variable in Railway dashboard"
            }
        
        elif provider == "supabase":
            return {
                "status": "success",
                "message": "✅ Connect to Supabase",
                "instructions": [
                    "1. Go to supabase.com",
                    "2. Create new project",
                    "3. Copy connection string",
                    "4. Add to .env as DATABASE_URL"
                ]
            }
        
        return {
            "status": "info",
            "message": "Manual database setup required"
        }

cloud_deployer = CloudDeployer()
