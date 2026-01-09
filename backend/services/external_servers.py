"""
External Server Connection Service
Connect to user's existing hosting platforms and cloud providers
"""

import os
import json
import subprocess
import shutil
import requests
from datetime import datetime
from typing import Dict, List, Optional
import sqlite3

class ExternalServerManager:
    """Manage connections to hosting platforms and cloud providers"""
    
    # Website Builders (where customers currently host)
    WEBSITE_BUILDERS = {
        "shopify": {
            "name": "Shopify",
            "description": "Import your Shopify store themes and assets",
            "icon": "🛒",
            "fields": ["store_url", "api_key", "api_secret", "access_token"],
            "features": ["themes", "products", "pages", "assets"],
            "avg_cost": "$29-299/month"
        },
        "wix": {
            "name": "Wix",
            "description": "Import your Wix website",
            "icon": "🌐",
            "fields": ["account_id", "api_key", "site_id"],
            "features": ["pages", "media", "database"],
            "avg_cost": "$16-159/month"
        },
        "squarespace": {
            "name": "Squarespace",
            "description": "Import your Squarespace site",
            "icon": "⬛",
            "fields": ["api_key", "site_id"],
            "features": ["pages", "styles", "images"],
            "avg_cost": "$16-52/month"
        },
        "webflow": {
            "name": "Webflow",
            "description": "Import your Webflow project",
            "icon": "🔷",
            "fields": ["api_token", "site_id"],
            "features": ["pages", "cms", "assets", "styles"],
            "avg_cost": "$14-39/month"
        },
        "wordpress_com": {
            "name": "WordPress.com",
            "description": "Import your WordPress.com site",
            "icon": "📝",
            "fields": ["site_url", "application_password"],
            "features": ["posts", "pages", "media", "themes"],
            "avg_cost": "$4-45/month"
        },
        "bigcommerce": {
            "name": "BigCommerce",
            "description": "Import your BigCommerce store",
            "icon": "🛍️",
            "fields": ["store_hash", "api_token", "client_id"],
            "features": ["products", "themes", "pages"],
            "avg_cost": "$29-299/month"
        },
        "weebly": {
            "name": "Weebly",
            "description": "Import your Weebly website",
            "icon": "🔶",
            "fields": ["api_key", "site_id"],
            "features": ["pages", "blog", "media"],
            "avg_cost": "$10-26/month"
        },
        "godaddy": {
            "name": "GoDaddy Website Builder",
            "description": "Import your GoDaddy site",
            "icon": "🟢",
            "fields": ["api_key", "api_secret", "customer_id"],
            "features": ["pages", "media"],
            "avg_cost": "$10-25/month"
        }
    }
    
    # Real Cloud Providers (where customers can migrate to)
    CLOUD_PROVIDERS = {
        "aws": {
            "name": "Amazon Web Services",
            "description": "Full cloud infrastructure - S3, EC2, Lambda, etc.",
            "icon": "🟠",
            "fields": ["access_key_id", "secret_access_key", "region"],
            "services": ["S3", "EC2", "Lambda", "Amplify", "CloudFront", "RDS"],
            "potential_savings": "60-80%"
        },
        "gcp": {
            "name": "Google Cloud Platform",
            "description": "Google's cloud - Storage, Compute, Firebase, etc.",
            "icon": "🔵",
            "fields": ["project_id", "credentials_json"],
            "services": ["Cloud Storage", "Cloud Run", "Firebase", "App Engine"],
            "potential_savings": "60-80%"
        },
        "azure": {
            "name": "Microsoft Azure",
            "description": "Microsoft's cloud - Blob, App Service, Functions",
            "icon": "🟦",
            "fields": ["subscription_id", "tenant_id", "client_id", "client_secret"],
            "services": ["Blob Storage", "App Service", "Functions", "Static Web Apps"],
            "potential_savings": "60-80%"
        },
        "oracle": {
            "name": "Oracle Cloud",
            "description": "Oracle's cloud with generous free tier",
            "icon": "🔴",
            "fields": ["tenancy_ocid", "user_ocid", "fingerprint", "private_key", "region"],
            "services": ["Object Storage", "Compute", "Autonomous DB"],
            "potential_savings": "70-90%"
        },
        "digitalocean": {
            "name": "DigitalOcean",
            "description": "Simple cloud hosting - Droplets, Spaces, Apps",
            "icon": "💧",
            "fields": ["api_token"],
            "services": ["Droplets", "Spaces", "App Platform", "Databases"],
            "potential_savings": "50-70%"
        },
        "supabase": {
            "name": "Supabase",
            "description": "Open source Firebase alternative",
            "icon": "🟩",
            "fields": ["project_url", "service_role_key"],
            "services": ["Database", "Auth", "Storage", "Edge Functions"],
            "potential_savings": "70-90%"
        },
        "vercel": {
            "name": "Vercel",
            "description": "Best for frontend/Next.js apps",
            "icon": "▲",
            "fields": ["api_token"],
            "services": ["Static Hosting", "Serverless Functions", "Edge"],
            "potential_savings": "50-70%"
        },
        "netlify": {
            "name": "Netlify",
            "description": "Great for static sites and JAMstack",
            "icon": "🌐",
            "fields": ["api_token"],
            "services": ["Static Hosting", "Functions", "Forms", "Identity"],
            "potential_savings": "50-70%"
        },
        "cloudflare": {
            "name": "Cloudflare",
            "description": "CDN, Pages, Workers - great performance",
            "icon": "🟧",
            "fields": ["api_token", "account_id"],
            "services": ["Pages", "Workers", "R2 Storage", "D1 Database"],
            "potential_savings": "60-80%"
        }
    }
    
    # Traditional Hosting (SFTP/FTP access)
    TRADITIONAL_HOSTING = {
        "sftp": {
            "name": "SFTP/SSH",
            "description": "Any server with SSH access",
            "icon": "🔐",
            "fields": ["host", "port", "username", "password", "private_key"],
            "default_port": 22
        },
        "ftp": {
            "name": "FTP",
            "description": "Traditional FTP hosting",
            "icon": "📁",
            "fields": ["host", "port", "username", "password"],
            "default_port": 21
        },
        "cpanel": {
            "name": "cPanel",
            "description": "cPanel hosting (Bluehost, HostGator, etc.)",
            "icon": "🖥️",
            "fields": ["host", "username", "api_token"],
            "default_port": 2083
        }
    }
    
    # Git Repositories
    GIT_PROVIDERS = {
        "github": {
            "name": "GitHub",
            "description": "Import from GitHub repository",
            "icon": "🐙",
            "fields": ["token", "repo_url"]
        },
        "gitlab": {
            "name": "GitLab",
            "description": "Import from GitLab repository",
            "icon": "🦊",
            "fields": ["token", "repo_url"]
        },
        "bitbucket": {
            "name": "Bitbucket",
            "description": "Import from Bitbucket repository",
            "icon": "🪣",
            "fields": ["username", "app_password", "repo_url"]
        }
    }
    
    def __init__(self):
        self.db_path = "/home/appdev/claudebuild/backend/database.db"
        self._init_db()
    
    def _init_db(self):
        """Initialize database table for server connections"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS external_servers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                type TEXT NOT NULL,
                category TEXT NOT NULL,
                host TEXT,
                port INTEGER,
                credentials TEXT,
                last_connected TIMESTAMP,
                status TEXT DEFAULT 'disconnected',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(user_id, name)
            )
        ''')
        
        # Table for discovered projects/sites from providers
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS discovered_projects (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                server_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                type TEXT,
                path TEXT,
                size INTEGER,
                last_modified TIMESTAMP,
                metadata TEXT,
                FOREIGN KEY (server_id) REFERENCES external_servers(id)
            )
        ''')
        conn.commit()
        conn.close()
    
    def list_all_providers(self) -> Dict:
        """List all available providers by category"""
        return {
            "website_builders": [
                {
                    "id": k,
                    "name": v["name"],
                    "description": v["description"],
                    "icon": v["icon"],
                    "fields": v["fields"],
                    "avg_cost": v.get("avg_cost", ""),
                    "features": v.get("features", [])
                }
                for k, v in self.WEBSITE_BUILDERS.items()
            ],
            "cloud_providers": [
                {
                    "id": k,
                    "name": v["name"],
                    "description": v["description"],
                    "icon": v["icon"],
                    "fields": v["fields"],
                    "services": v.get("services", []),
                    "potential_savings": v.get("potential_savings", "")
                }
                for k, v in self.CLOUD_PROVIDERS.items()
            ],
            "traditional_hosting": [
                {
                    "id": k,
                    "name": v["name"],
                    "description": v["description"],
                    "icon": v["icon"],
                    "fields": v["fields"],
                    "default_port": v.get("default_port")
                }
                for k, v in self.TRADITIONAL_HOSTING.items()
            ],
            "git_providers": [
                {
                    "id": k,
                    "name": v["name"],
                    "description": v["description"],
                    "icon": v["icon"],
                    "fields": v["fields"]
                }
                for k, v in self.GIT_PROVIDERS.items()
            ]
        }
    
    def get_provider_category(self, provider_id: str) -> Optional[str]:
        """Get the category of a provider"""
        if provider_id in self.WEBSITE_BUILDERS:
            return "website_builders"
        elif provider_id in self.CLOUD_PROVIDERS:
            return "cloud_providers"
        elif provider_id in self.TRADITIONAL_HOSTING:
            return "traditional_hosting"
        elif provider_id in self.GIT_PROVIDERS:
            return "git_providers"
        return None
    
    def get_provider_info(self, provider_id: str) -> Optional[Dict]:
        """Get provider info by ID"""
        for providers in [self.WEBSITE_BUILDERS, self.CLOUD_PROVIDERS, 
                         self.TRADITIONAL_HOSTING, self.GIT_PROVIDERS]:
            if provider_id in providers:
                return providers[provider_id]
        return None
    
    def add_server(self, user_id: int, name: str, provider_id: str, config: Dict) -> Dict:
        """Add a new server/platform connection"""
        category = self.get_provider_category(provider_id)
        if not category:
            return {"success": False, "error": f"Unknown provider: {provider_id}"}
        
        credentials = json.dumps(config)
        
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            cursor.execute('''
                INSERT INTO external_servers (user_id, name, type, category, host, credentials)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (
                user_id,
                name,
                provider_id,
                category,
                config.get('host', config.get('store_url', config.get('site_url', ''))),
                credentials
            ))
            server_id = cursor.lastrowid
            conn.commit()
            conn.close()
            
            return {"success": True, "server_id": server_id}
        except sqlite3.IntegrityError:
            return {"success": False, "error": "Connection with this name already exists"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def list_servers(self, user_id: int) -> List[Dict]:
        """List user's connected platforms"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            SELECT id, name, type, category, host, status, last_connected, created_at
            FROM external_servers WHERE user_id = ?
            ORDER BY category, name
        ''', (user_id,))
        
        servers = []
        for row in cursor.fetchall():
            provider_info = self.get_provider_info(row[2])
            servers.append({
                "id": row[0],
                "name": row[1],
                "type": row[2],
                "category": row[3],
                "host": row[4],
                "status": row[5],
                "last_connected": row[6],
                "created_at": row[7],
                "icon": provider_info.get("icon", "🔌") if provider_info else "🔌",
                "provider_name": provider_info.get("name", row[2]) if provider_info else row[2]
            })
        conn.close()
        return servers
    
    def test_connection(self, user_id: int, server_id: int) -> Dict:
        """Test connection and discover projects/sites"""
        server = self._get_server(user_id, server_id)
        if not server:
            return {"success": False, "error": "Connection not found"}
        
        config = json.loads(server['credentials'])
        provider_id = server['type']
        
        try:
            # Test based on provider type
            if provider_id == 'shopify':
                return self._test_shopify(config)
            elif provider_id == 'aws':
                return self._test_aws(config)
            elif provider_id == 'gcp':
                return self._test_gcp(config)
            elif provider_id == 'vercel':
                return self._test_vercel(config)
            elif provider_id == 'netlify':
                return self._test_netlify(config)
            elif provider_id == 'github':
                return self._test_github(config)
            elif provider_id == 'sftp':
                return self._test_sftp(config)
            elif provider_id == 'supabase':
                return self._test_supabase(config)
            else:
                return {"success": True, "message": "Connection saved (manual verification needed)"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _test_shopify(self, config: Dict) -> Dict:
        """Test Shopify connection and list themes"""
        try:
            store_url = config.get('store_url', '').rstrip('/')
            access_token = config.get('access_token')
            
            if not store_url or not access_token:
                return {"success": False, "error": "Store URL and access token required"}
            
            # Get shop info
            headers = {
                'X-Shopify-Access-Token': access_token,
                'Content-Type': 'application/json'
            }
            
            resp = requests.get(
                f"{store_url}/admin/api/2024-01/shop.json",
                headers=headers,
                timeout=10
            )
            
            if resp.status_code == 200:
                shop = resp.json().get('shop', {})
                
                # Get themes
                themes_resp = requests.get(
                    f"{store_url}/admin/api/2024-01/themes.json",
                    headers=headers,
                    timeout=10
                )
                themes = themes_resp.json().get('themes', []) if themes_resp.status_code == 200 else []
                
                return {
                    "success": True,
                    "message": f"Connected to {shop.get('name', 'store')}",
                    "shop_name": shop.get('name'),
                    "shop_email": shop.get('email'),
                    "themes": [{"id": t['id'], "name": t['name'], "role": t['role']} for t in themes]
                }
            else:
                return {"success": False, "error": f"API error: {resp.status_code}"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _test_aws(self, config: Dict) -> Dict:
        """Test AWS connection and list resources"""
        try:
            import boto3
            
            session = boto3.Session(
                aws_access_key_id=config.get('access_key_id'),
                aws_secret_access_key=config.get('secret_access_key'),
                region_name=config.get('region', 'us-east-1')
            )
            
            resources = []
            
            # List S3 buckets
            s3 = session.client('s3')
            buckets = s3.list_buckets().get('Buckets', [])
            for bucket in buckets:
                resources.append({
                    "type": "S3 Bucket",
                    "name": bucket['Name'],
                    "created": str(bucket['CreationDate'])
                })
            
            return {
                "success": True,
                "message": f"Connected! Found {len(resources)} resources",
                "resources": resources[:20]  # Limit to 20
            }
        except ImportError:
            return {"success": False, "error": "AWS SDK not installed. Run: pip install boto3"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _test_vercel(self, config: Dict) -> Dict:
        """Test Vercel connection and list projects"""
        try:
            token = config.get('api_token')
            headers = {'Authorization': f'Bearer {token}'}
            
            # Get projects
            resp = requests.get(
                'https://api.vercel.com/v9/projects',
                headers=headers,
                timeout=10
            )
            
            if resp.status_code == 200:
                projects = resp.json().get('projects', [])
                return {
                    "success": True,
                    "message": f"Connected! Found {len(projects)} projects",
                    "projects": [
                        {"name": p['name'], "framework": p.get('framework'), "updated": p.get('updatedAt')}
                        for p in projects[:20]
                    ]
                }
            else:
                return {"success": False, "error": f"API error: {resp.status_code}"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _test_netlify(self, config: Dict) -> Dict:
        """Test Netlify connection and list sites"""
        try:
            token = config.get('api_token')
            headers = {'Authorization': f'Bearer {token}'}
            
            resp = requests.get(
                'https://api.netlify.com/api/v1/sites',
                headers=headers,
                timeout=10
            )
            
            if resp.status_code == 200:
                sites = resp.json()
                return {
                    "success": True,
                    "message": f"Connected! Found {len(sites)} sites",
                    "sites": [
                        {"name": s['name'], "url": s.get('url'), "updated": s.get('updated_at')}
                        for s in sites[:20]
                    ]
                }
            else:
                return {"success": False, "error": f"API error: {resp.status_code}"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _test_supabase(self, config: Dict) -> Dict:
        """Test Supabase connection"""
        try:
            project_url = config.get('project_url', '').rstrip('/')
            service_key = config.get('service_role_key')
            
            headers = {
                'apikey': service_key,
                'Authorization': f'Bearer {service_key}'
            }
            
            # Test by listing buckets
            resp = requests.get(
                f"{project_url}/storage/v1/bucket",
                headers=headers,
                timeout=10
            )
            
            if resp.status_code == 200:
                buckets = resp.json()
                return {
                    "success": True,
                    "message": f"Connected! Found {len(buckets)} storage buckets",
                    "buckets": [{"name": b['name'], "public": b.get('public')} for b in buckets]
                }
            else:
                return {"success": False, "error": f"API error: {resp.status_code}"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _test_github(self, config: Dict) -> Dict:
        """Test GitHub connection"""
        try:
            token = config.get('token')
            headers = {'Authorization': f'token {token}'}
            
            # Get user info
            resp = requests.get('https://api.github.com/user', headers=headers, timeout=10)
            
            if resp.status_code == 200:
                user = resp.json()
                
                # Get repos
                repos_resp = requests.get(
                    'https://api.github.com/user/repos?sort=updated&per_page=20',
                    headers=headers,
                    timeout=10
                )
                repos = repos_resp.json() if repos_resp.status_code == 200 else []
                
                return {
                    "success": True,
                    "message": f"Connected as {user.get('login')}",
                    "repos": [
                        {"name": r['name'], "full_name": r['full_name'], "private": r['private']}
                        for r in repos
                    ]
                }
            else:
                return {"success": False, "error": f"API error: {resp.status_code}"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _test_sftp(self, config: Dict) -> Dict:
        """Test SFTP connection"""
        try:
            import paramiko
            
            ssh = paramiko.SSHClient()
            ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
            
            connect_args = {
                'hostname': config['host'],
                'port': int(config.get('port', 22)),
                'username': config['username'],
            }
            
            if config.get('private_key'):
                from io import StringIO
                key = paramiko.RSAKey.from_private_key(StringIO(config['private_key']))
                connect_args['pkey'] = key
            else:
                connect_args['password'] = config['password']
            
            ssh.connect(**connect_args, timeout=10)
            sftp = ssh.open_sftp()
            files = sftp.listdir('.')
            sftp.close()
            ssh.close()
            
            return {
                "success": True,
                "message": f"Connected! Found {len(files)} items in root"
            }
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _test_gcp(self, config: Dict) -> Dict:
        """Test Google Cloud connection"""
        # Requires google-cloud-storage package
        return {"success": True, "message": "GCP credentials saved (verify in GCP Console)"}
    
    def _get_server(self, user_id: int, server_id: int) -> Optional[Dict]:
        """Get server details"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            SELECT id, name, type, category, host, credentials, status
            FROM external_servers WHERE id = ? AND user_id = ?
        ''', (server_id, user_id))
        
        row = cursor.fetchone()
        conn.close()
        
        if row:
            return {
                "id": row[0],
                "name": row[1],
                "type": row[2],
                "category": row[3],
                "host": row[4],
                "credentials": row[5],
                "status": row[6]
            }
        return None
    
    def delete_server(self, user_id: int, server_id: int) -> Dict:
        """Delete a server connection"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('DELETE FROM external_servers WHERE id = ? AND user_id = ?', (server_id, user_id))
        deleted = cursor.rowcount > 0
        conn.commit()
        conn.close()
        return {"success": deleted}
    
    def list_provider_projects(self, user_id: int, server_id: int) -> Dict:
        """List all projects/sites from a connected provider"""
        server = self._get_server(user_id, server_id)
        if not server:
            return {"success": False, "error": "Connection not found"}
        
        # This calls test_connection which returns discovered projects
        return self.test_connection(user_id, server_id)
    
    def get_savings_comparison(self, current_provider: str, monthly_cost: float) -> Dict:
        """Calculate potential savings when migrating to cloud providers"""
        comparisons = []
        
        for provider_id, provider in self.CLOUD_PROVIDERS.items():
            savings_range = provider.get('potential_savings', '50-70%')
            min_savings = int(savings_range.split('-')[0].replace('%', ''))
            max_savings = int(savings_range.split('-')[1].replace('%', ''))
            
            comparisons.append({
                "provider": provider['name'],
                "icon": provider['icon'],
                "estimated_monthly": f"${monthly_cost * (1 - max_savings/100):.2f} - ${monthly_cost * (1 - min_savings/100):.2f}",
                "potential_savings": f"${monthly_cost * min_savings/100:.2f} - ${monthly_cost * max_savings/100:.2f}/month",
                "services": provider['services'][:3]
            })
        
        return {
            "current_provider": current_provider,
            "current_cost": f"${monthly_cost}/month",
            "alternatives": comparisons
        }


# Singleton
external_server_manager = ExternalServerManager()
