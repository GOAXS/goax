"""
GOAX Cloud Providers - Deploy to major cloud platforms
"""

import os
import json
import subprocess
from typing import Dict, List, Optional
from datetime import datetime

class CloudProviders:
    """Manage connections and deployments to cloud providers"""
    
    PROVIDERS = {
        "aws": {
            "name": "Amazon Web Services",
            "services": ["S3", "EC2", "Lambda", "Amplify", "CloudFront"],
            "config_required": ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_REGION"],
        },
        "gcp": {
            "name": "Google Cloud Platform", 
            "services": ["Cloud Storage", "Cloud Run", "Firebase", "App Engine"],
            "config_required": ["GOOGLE_APPLICATION_CREDENTIALS", "GCP_PROJECT_ID"],
        },
        "azure": {
            "name": "Microsoft Azure",
            "services": ["Blob Storage", "App Service", "Static Web Apps", "Functions"],
            "config_required": ["AZURE_SUBSCRIPTION_ID", "AZURE_TENANT_ID", "AZURE_CLIENT_ID", "AZURE_CLIENT_SECRET"],
        },
        "vercel": {
            "name": "Vercel",
            "services": ["Static Hosting", "Serverless Functions", "Edge Functions"],
            "config_required": ["VERCEL_TOKEN"],
        },
        "netlify": {
            "name": "Netlify",
            "services": ["Static Hosting", "Functions", "Forms"],
            "config_required": ["NETLIFY_AUTH_TOKEN", "NETLIFY_SITE_ID"],
        },
        "supabase": {
            "name": "Supabase",
            "services": ["Database", "Auth", "Storage", "Edge Functions"],
            "config_required": ["SUPABASE_URL", "SUPABASE_KEY"],
        },
        "digitalocean": {
            "name": "DigitalOcean",
            "services": ["Spaces", "App Platform", "Droplets"],
            "config_required": ["DIGITALOCEAN_TOKEN"],
        },
        "heroku": {
            "name": "Heroku",
            "services": ["Dynos", "Add-ons", "Pipelines"],
            "config_required": ["HEROKU_API_KEY"],
        },
        "cloudflare": {
            "name": "Cloudflare",
            "services": ["Pages", "Workers", "R2 Storage"],
            "config_required": ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"],
        },

    }
    
    def __init__(self):
        self.config_path = "/home/appdev/claudebuild/backend/cloud_config.json"
        self.configs = self._load_configs()
    
    def _load_configs(self) -> Dict:
        """Load saved cloud configurations"""
        if os.path.exists(self.config_path):
            with open(self.config_path, 'r') as f:
                return json.load(f)
        return {}
    
    def _save_configs(self):
        """Save cloud configurations"""
        with open(self.config_path, 'w') as f:
            json.dump(self.configs, f, indent=2)
    
    def list_providers(self) -> List[Dict]:
        """List all available providers and their connection status"""
        providers = []
        for key, info in self.PROVIDERS.items():
            connected = key in self.configs and self._verify_connection(key)
            providers.append({
                "id": key,
                "name": info["name"],
                "services": info["services"],
                "connected": connected,
                "config_required": info["config_required"],
            })
        return providers
    
    def connect_provider(self, provider_id: str, credentials: Dict) -> Dict:
        """Connect to a cloud provider"""
        if provider_id not in self.PROVIDERS:
            return {"success": False, "error": "Unknown provider"}
        
        provider = self.PROVIDERS[provider_id]
        
        # Validate required credentials
        missing = []
        for req in provider["config_required"]:
            if req not in credentials or not credentials[req]:
                missing.append(req)
        
        if missing:
            return {"success": False, "error": f"Missing credentials: {', '.join(missing)}"}
        
        # Store credentials (encrypted in production)
        self.configs[provider_id] = {
            "credentials": credentials,
            "connected_at": datetime.now().isoformat(),
        }
        self._save_configs()
        
        # Verify connection
        if self._verify_connection(provider_id):
            return {"success": True, "message": f"Connected to {provider['name']}"}
        else:
            del self.configs[provider_id]
            self._save_configs()
            return {"success": False, "error": "Connection verification failed"}
    
    def disconnect_provider(self, provider_id: str) -> Dict:
        """Disconnect from a cloud provider"""
        if provider_id in self.configs:
            del self.configs[provider_id]
            self._save_configs()
            return {"success": True}
        return {"success": False, "error": "Provider not connected"}
    
    def _verify_connection(self, provider_id: str) -> bool:
        """Verify connection to provider"""
        if provider_id not in self.configs:
            return False
        
        creds = self.configs[provider_id].get("credentials", {})
        
        try:
            if provider_id == "vercel":
                # Test Vercel API
                import requests
                resp = requests.get(
                    "https://api.vercel.com/v2/user",
                    headers={"Authorization": f"Bearer {creds.get('VERCEL_TOKEN')}"},
                    timeout=10
                )
                return resp.status_code == 200
            
            elif provider_id == "supabase":
                # Test Supabase connection
                import requests
                resp = requests.get(
                    f"{creds.get('SUPABASE_URL')}/rest/v1/",
                    headers={"apikey": creds.get("SUPABASE_KEY")},
                    timeout=10
                )
                return resp.status_code in [200, 401]  # 401 is OK, means API is reachable
            
            elif provider_id == "netlify":
                import requests
                resp = requests.get(
                    "https://api.netlify.com/api/v1/sites",
                    headers={"Authorization": f"Bearer {creds.get('NETLIFY_AUTH_TOKEN')}"},
                    timeout=10
                )
                return resp.status_code == 200
            
            # For others, assume connected if credentials exist
            return True
            
        except Exception as e:
            print(f"Connection verify failed for {provider_id}: {e}")
            return False
    
    def deploy(self, provider_id: str, project_path: str, options: Dict = None) -> Dict:
        """Deploy project to cloud provider"""
        if provider_id not in self.configs:
            return {"success": False, "error": "Provider not connected"}
        
        options = options or {}
        creds = self.configs[provider_id].get("credentials", {})
        
        try:
            if provider_id == "vercel":
                return self._deploy_vercel(project_path, creds, options)
            elif provider_id == "netlify":
                return self._deploy_netlify(project_path, creds, options)
            elif provider_id == "supabase":
                return self._deploy_supabase(project_path, creds, options)
            else:
                return {"success": False, "error": f"Deployment not implemented for {provider_id}"}
        
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _deploy_vercel(self, project_path: str, creds: Dict, options: Dict) -> Dict:
        """Deploy to Vercel"""
        # Check if vercel CLI is installed
        result = subprocess.run(["which", "vercel"], capture_output=True)
        if result.returncode != 0:
            # Install Vercel CLI
            subprocess.run(["npm", "install", "-g", "vercel"], capture_output=True)
        
        # Set environment
        env = os.environ.copy()
        env["VERCEL_TOKEN"] = creds.get("VERCEL_TOKEN", "")
        
        # Deploy
        cmd = ["vercel", "--yes", "--prod" if options.get("prod") else ""]
        cmd = [c for c in cmd if c]  # Remove empty strings
        
        result = subprocess.run(
            cmd,
            cwd=project_path,
            env=env,
            capture_output=True,
            text=True,
            timeout=300
        )
        
        if result.returncode == 0:
            # Extract URL from output
            url = result.stdout.strip().split('\n')[-1]
            return {"success": True, "url": url, "output": result.stdout}
        else:
            return {"success": False, "error": result.stderr}
    
    def _deploy_netlify(self, project_path: str, creds: Dict, options: Dict) -> Dict:
        """Deploy to Netlify"""
        # Check if netlify CLI is installed
        result = subprocess.run(["which", "netlify"], capture_output=True)
        if result.returncode != 0:
            subprocess.run(["npm", "install", "-g", "netlify-cli"], capture_output=True)
        
        env = os.environ.copy()
        env["NETLIFY_AUTH_TOKEN"] = creds.get("NETLIFY_AUTH_TOKEN", "")
        
        # Deploy
        cmd = ["netlify", "deploy", "--dir", project_path]
        if options.get("prod"):
            cmd.append("--prod")
        if creds.get("NETLIFY_SITE_ID"):
            cmd.extend(["--site", creds["NETLIFY_SITE_ID"]])
        
        result = subprocess.run(
            cmd,
            env=env,
            capture_output=True,
            text=True,
            timeout=300
        )
        
        if result.returncode == 0:
            return {"success": True, "output": result.stdout}
        else:
            return {"success": False, "error": result.stderr}
    
    def _deploy_supabase(self, project_path: str, creds: Dict, options: Dict) -> Dict:
        """Deploy database/functions to Supabase"""
        # This would handle Supabase Edge Functions deployment
        return {"success": False, "error": "Supabase deployment not yet implemented"}
    
    def get_provider_status(self, provider_id: str) -> Dict:
        """Get detailed status of a provider"""
        if provider_id not in self.PROVIDERS:
            return {"error": "Unknown provider"}
        
        info = self.PROVIDERS[provider_id]
        connected = provider_id in self.configs
        
        return {
            "id": provider_id,
            "name": info["name"],
            "services": info["services"],
            "connected": connected,
            "connected_at": self.configs.get(provider_id, {}).get("connected_at"),
        }


# Singleton instance
cloud_providers = CloudProviders()
