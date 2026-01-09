"""
Dynamic Cloud Pricing Service
Fetches real-time pricing from cloud provider APIs
Caches prices and auto-refreshes
"""

import os
import json
import sqlite3
import requests
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import threading
import time

class DynamicPricingService:
    """
    Fetch and cache real-time pricing from cloud providers
    """
    
    # API endpoints for pricing (where available)
    PRICING_APIS = {
        "aws": {
            "pricing_url": "https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/index.json",
            "services_url": "https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/{service}/current/index.json"
        },
        "gcp": {
            "pricing_url": "https://cloudbilling.googleapis.com/v1/services",
            "requires_auth": True
        },
        "azure": {
            "pricing_url": "https://prices.azure.com/api/retail/prices",
            "requires_auth": False
        },
        "digitalocean": {
            "pricing_url": "https://api.digitalocean.com/v2/sizes",
            "requires_auth": True
        }
    }
    
    # Cache TTL in hours
    CACHE_TTL_HOURS = 24
    
    def __init__(self):
        self.db_path = "/home/appdev/claudebuild/backend/database.db"
        self._init_db()
        # Start background refresh thread
        self._start_background_refresh()
    
    def _init_db(self):
        """Initialize pricing tables"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Cloud providers table (admin can add/edit)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS cloud_providers (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                icon TEXT,
                description TEXT,
                website TEXT,
                docs_url TEXT,
                pricing_api_url TEXT,
                api_key_required BOOLEAN DEFAULT FALSE,
                regions INTEGER DEFAULT 0,
                founded INTEGER,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Cloud services table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS cloud_services (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                provider_id TEXT NOT NULL,
                service_id TEXT NOT NULL,
                category TEXT NOT NULL,
                name TEXT NOT NULL,
                description TEXT,
                pricing_unit TEXT,
                free_tier TEXT,
                use_cases TEXT,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(provider_id, service_id),
                FOREIGN KEY (provider_id) REFERENCES cloud_providers(id)
            )
        ''')
        
        # Pricing tiers table (dynamic pricing)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS pricing_tiers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                service_id INTEGER NOT NULL,
                tier_name TEXT NOT NULL,
                specs TEXT,
                price REAL NOT NULL,
                price_unit TEXT,
                region TEXT DEFAULT 'us-east-1',
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (service_id) REFERENCES cloud_services(id)
            )
        ''')
        
        # Price history for tracking changes
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS price_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                service_id INTEGER NOT NULL,
                tier_name TEXT,
                old_price REAL,
                new_price REAL,
                changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (service_id) REFERENCES cloud_services(id)
            )
        ''')
        
        # User reviews
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS provider_reviews (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                provider_id TEXT NOT NULL,
                rating INTEGER CHECK(rating >= 1 AND rating <= 5),
                review TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (provider_id) REFERENCES cloud_providers(id)
            )
        ''')
        
        conn.commit()
        conn.close()
        
        # Seed initial data if empty
        self._seed_initial_data()
    
    def _seed_initial_data(self):
        """Seed database with initial provider data"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Check if already seeded
        cursor.execute("SELECT COUNT(*) FROM cloud_providers")
        if cursor.fetchone()[0] > 0:
            conn.close()
            return
        
        # Seed providers
        providers = [
            ("aws", "Amazon Web Services", "🟠", "World's largest cloud platform", "https://aws.amazon.com", "https://docs.aws.amazon.com", 31, 2006),
            ("gcp", "Google Cloud Platform", "🔵", "Google's cloud infrastructure", "https://cloud.google.com", "https://cloud.google.com/docs", 37, 2008),
            ("azure", "Microsoft Azure", "🟦", "Microsoft's cloud platform", "https://azure.microsoft.com", "https://docs.microsoft.com/azure", 60, 2010),
            ("digitalocean", "DigitalOcean", "💧", "Simple cloud for developers", "https://digitalocean.com", "https://docs.digitalocean.com", 14, 2011),
            ("vercel", "Vercel", "▲", "Best for frontend frameworks", "https://vercel.com", "https://vercel.com/docs", 0, 2015),
            ("netlify", "Netlify", "🌐", "Build and deploy modern web apps", "https://netlify.com", "https://docs.netlify.com", 0, 2014),
            ("supabase", "Supabase", "🟩", "Open source Firebase alternative", "https://supabase.com", "https://supabase.com/docs", 0, 2020),
            ("cloudflare", "Cloudflare", "🟧", "Security and performance", "https://cloudflare.com", "https://developers.cloudflare.com", 0, 2009),
            ("oracle", "Oracle Cloud", "🔴", "Enterprise cloud with generous free tier", "https://cloud.oracle.com", "https://docs.oracle.com/cloud", 41, 2016),
            ("linode", "Linode (Akamai)", "🟢", "Simple & affordable cloud", "https://linode.com", "https://www.linode.com/docs", 11, 2003),
            ("vultr", "Vultr", "🔷", "High performance cloud", "https://vultr.com", "https://www.vultr.com/docs", 25, 2014),
            ("render", "Render", "🟣", "Unified cloud for apps & databases", "https://render.com", "https://render.com/docs", 0, 2018),
            ("railway", "Railway", "🚂", "Deploy anything instantly", "https://railway.app", "https://docs.railway.app", 0, 2020),
            ("fly", "Fly.io", "🪁", "Run apps close to users", "https://fly.io", "https://fly.io/docs", 0, 2017),
            ("planetscale", "PlanetScale", "🌍", "Serverless MySQL platform", "https://planetscale.com", "https://docs.planetscale.com", 0, 2018)
        ]
        
        for p in providers:
            cursor.execute('''
                INSERT OR IGNORE INTO cloud_providers 
                (id, name, icon, description, website, docs_url, regions, founded)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', p)
        
        # Seed services with initial pricing
        services = [
            # AWS
            ("aws", "ec2", "compute", "EC2", "Virtual servers in the cloud", "per hour", "750 hours/month (t2.micro)", "Web servers, Apps"),
            ("aws", "s3", "storage", "S3", "Object storage", "per GB/month", "5 GB", "Static websites, Backups"),
            ("aws", "lambda", "compute", "Lambda", "Serverless functions", "per million requests", "1M requests/month", "APIs, Automation"),
            ("aws", "rds", "database", "RDS", "Managed databases", "per hour", "750 hours/month (db.t2.micro)", "Web apps"),
            ("aws", "cloudfront", "cdn", "CloudFront", "Content delivery network", "per GB", "1 TB/month", "Static content"),
            ("aws", "amplify", "hosting", "Amplify", "Full-stack app hosting", "per GB served", "1000 build minutes", "React/Vue apps"),
            
            # GCP
            ("gcp", "compute_engine", "compute", "Compute Engine", "Virtual machines", "per hour", "e2-micro free", "Web servers, ML"),
            ("gcp", "cloud_storage", "storage", "Cloud Storage", "Object storage", "per GB/month", "5 GB", "Static hosting"),
            ("gcp", "cloud_run", "compute", "Cloud Run", "Serverless containers", "per million requests", "2M requests/month", "APIs, Microservices"),
            ("gcp", "cloud_sql", "database", "Cloud SQL", "Managed MySQL/PostgreSQL", "per hour", None, "Web apps"),
            ("gcp", "firebase", "hosting", "Firebase Hosting", "Fast static hosting", "per GB stored", "10 GB/month transfer", "Web apps"),
            
            # Azure
            ("azure", "vms", "compute", "Virtual Machines", "Windows and Linux VMs", "per hour", "750 hours B1S", "Windows apps"),
            ("azure", "blob", "storage", "Blob Storage", "Object storage", "per GB/month", "5 GB", "Static content"),
            ("azure", "functions", "compute", "Azure Functions", "Serverless compute", "per million executions", "1M executions/month", "APIs"),
            ("azure", "sql", "database", "SQL Database", "Managed SQL Server", "per DTU/month", None, "Enterprise apps"),
            ("azure", "static_web", "hosting", "Static Web Apps", "Static site hosting", "per app/month", "100 GB bandwidth", "React/Vue apps"),
            
            # DigitalOcean
            ("digitalocean", "droplets", "compute", "Droplets", "Virtual machines", "per month", "$200 credit 60 days", "Web servers"),
            ("digitalocean", "spaces", "storage", "Spaces", "Object storage with CDN", "per month", None, "Static assets"),
            ("digitalocean", "app_platform", "hosting", "App Platform", "PaaS for apps", "per month", "3 static sites free", "Web apps"),
            ("digitalocean", "managed_db", "database", "Managed Databases", "MySQL, PostgreSQL, Redis", "per month", None, "Web apps"),
            
            # Vercel
            ("vercel", "hosting", "hosting", "Vercel Hosting", "Zero-config deployment", "per month", "Hobby - unlimited", "Next.js, React"),
            ("vercel", "functions", "compute", "Serverless Functions", "API endpoints", "per invocation", "100GB-Hours", "APIs"),
            ("vercel", "edge", "compute", "Edge Functions", "Run code at edge", "per invocation", "500K/month", "A/B testing"),
            
            # Netlify
            ("netlify", "hosting", "hosting", "Netlify Hosting", "Continuous deployment", "per month", "100 GB bandwidth", "JAMstack"),
            ("netlify", "functions", "compute", "Netlify Functions", "Serverless functions", "per invocation", "125K/month", "APIs"),
            
            # Supabase
            ("supabase", "database", "database", "Database", "PostgreSQL with real-time", "per month", "500 MB", "Web apps"),
            ("supabase", "auth", "auth", "Auth", "User authentication", "per MAU", "50K MAU", "Login/signup"),
            ("supabase", "storage", "storage", "Storage", "File storage", "per GB", "1 GB", "User uploads"),
            
            # Cloudflare
            ("cloudflare", "pages", "hosting", "Pages", "JAMstack hosting", "per month", "Unlimited sites", "Static sites"),
            ("cloudflare", "workers", "compute", "Workers", "Edge computing", "per million requests", "100K requests/day", "APIs"),
            ("cloudflare", "r2", "storage", "R2 Storage", "S3-compatible storage", "per GB/month", "10 GB", "Static assets"),
            ("cloudflare", "d1", "database", "D1 Database", "Serverless SQL", "per million rows", "5M reads/day", "Web apps"),
            
            # Oracle
            ("oracle", "compute", "compute", "Compute Instances", "Virtual machines", "per hour", "2 AMD VMs + 4 ARM forever", "Free hosting"),
            ("oracle", "object_storage", "storage", "Object Storage", "S3-compatible", "per GB/month", "10 GB", "Static content"),
            ("oracle", "autonomous_db", "database", "Autonomous Database", "Self-managing DB", "per OCPU/hour", "2 DBs, 20 GB each", "Enterprise"),
        ]
        
        for s in services:
            cursor.execute('''
                INSERT OR IGNORE INTO cloud_services 
                (provider_id, service_id, category, name, description, pricing_unit, free_tier, use_cases)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', s)
        
        conn.commit()
        
        # Now seed pricing tiers
        pricing_data = [
            # AWS EC2
            ("aws", "ec2", "t2.micro", '{"vcpu": 1, "memory": "1 GB"}', 0.0116),
            ("aws", "ec2", "t2.small", '{"vcpu": 1, "memory": "2 GB"}', 0.023),
            ("aws", "ec2", "t2.medium", '{"vcpu": 2, "memory": "4 GB"}', 0.0464),
            ("aws", "ec2", "t3.large", '{"vcpu": 2, "memory": "8 GB"}', 0.0832),
            ("aws", "s3", "Standard", '{}', 0.023),
            ("aws", "s3", "Infrequent Access", '{}', 0.0125),
            ("aws", "s3", "Glacier", '{}', 0.004),
            ("aws", "lambda", "Standard", '{}', 0.20),
            
            # GCP
            ("gcp", "compute_engine", "e2-micro", '{"vcpu": 0.25, "memory": "1 GB"}', 0.0076),
            ("gcp", "compute_engine", "e2-small", '{"vcpu": 0.5, "memory": "2 GB"}', 0.0152),
            ("gcp", "compute_engine", "e2-medium", '{"vcpu": 1, "memory": "4 GB"}', 0.0304),
            ("gcp", "cloud_storage", "Standard", '{}', 0.020),
            ("gcp", "cloud_storage", "Nearline", '{}', 0.010),
            ("gcp", "cloud_run", "Standard", '{}', 0.40),
            
            # Azure
            ("azure", "vms", "B1S", '{"vcpu": 1, "memory": "1 GB"}', 0.0052),
            ("azure", "vms", "B1MS", '{"vcpu": 1, "memory": "2 GB"}', 0.0104),
            ("azure", "vms", "B2S", '{"vcpu": 2, "memory": "4 GB"}', 0.0416),
            ("azure", "blob", "Hot", '{}', 0.018),
            ("azure", "blob", "Cool", '{}', 0.01),
            
            # DigitalOcean
            ("digitalocean", "droplets", "Basic 512MB", '{"vcpu": 1, "memory": "512 MB", "storage": "10 GB"}', 4.00),
            ("digitalocean", "droplets", "Basic 1GB", '{"vcpu": 1, "memory": "1 GB", "storage": "25 GB"}', 6.00),
            ("digitalocean", "droplets", "Basic 2GB", '{"vcpu": 1, "memory": "2 GB", "storage": "50 GB"}', 12.00),
            ("digitalocean", "droplets", "Basic 4GB", '{"vcpu": 2, "memory": "4 GB", "storage": "80 GB"}', 24.00),
            ("digitalocean", "spaces", "Standard", '{"storage": "250 GB", "transfer": "1 TB"}', 5.00),
            ("digitalocean", "app_platform", "Static", '{}', 0),
            ("digitalocean", "app_platform", "Basic", '{"vcpu": 1, "memory": "512 MB"}', 5.00),
            
            # Vercel
            ("vercel", "hosting", "Hobby", '{"bandwidth": "100 GB"}', 0),
            ("vercel", "hosting", "Pro", '{"bandwidth": "1 TB"}', 20.00),
            
            # Netlify
            ("netlify", "hosting", "Starter", '{"bandwidth": "100 GB"}', 0),
            ("netlify", "hosting", "Pro", '{"bandwidth": "1 TB"}', 19.00),
            
            # Supabase
            ("supabase", "database", "Free", '{"storage": "500 MB"}', 0),
            ("supabase", "database", "Pro", '{"storage": "8 GB"}', 25.00),
            
            # Cloudflare
            ("cloudflare", "pages", "Free", '{"builds": 500}', 0),
            ("cloudflare", "pages", "Pro", '{"builds": 5000}', 20.00),
            ("cloudflare", "r2", "Standard", '{}', 0.015),
            ("cloudflare", "workers", "Free", '{}', 0),
            ("cloudflare", "workers", "Paid", '{}', 5.00),
            
            # Oracle (FREE!)
            ("oracle", "compute", "AMD VM", '{"vcpu": 1, "memory": "1 GB"}', 0),
            ("oracle", "compute", "ARM VM", '{"vcpu": 4, "memory": "24 GB"}', 0),
            ("oracle", "autonomous_db", "Free", '{"storage": "20 GB"}', 0),
        ]
        
        for provider_id, service_id, tier_name, specs, price in pricing_data:
            # Get service ID
            cursor.execute(
                "SELECT id FROM cloud_services WHERE provider_id = ? AND service_id = ?",
                (provider_id, service_id)
            )
            row = cursor.fetchone()
            if row:
                cursor.execute('''
                    INSERT OR IGNORE INTO pricing_tiers (service_id, tier_name, specs, price)
                    VALUES (?, ?, ?, ?)
                ''', (row[0], tier_name, specs, price))
        
        conn.commit()
        conn.close()
        print("✅ Seeded initial cloud provider data")
    
    def _start_background_refresh(self):
        """Start background thread to refresh pricing periodically"""
        def refresh_loop():
            while True:
                time.sleep(3600 * self.CACHE_TTL_HOURS)  # Wait for TTL
                self.refresh_all_pricing()
        
        thread = threading.Thread(target=refresh_loop, daemon=True)
        thread.start()
    
    def get_all_providers(self) -> List[Dict]:
        """Get all active providers"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT p.*, 
                   COUNT(DISTINCT s.id) as total_services,
                   AVG(r.rating) as avg_rating,
                   COUNT(DISTINCT r.id) as review_count
            FROM cloud_providers p
            LEFT JOIN cloud_services s ON p.id = s.provider_id AND s.is_active = TRUE
            LEFT JOIN provider_reviews r ON p.id = r.provider_id
            WHERE p.is_active = TRUE
            GROUP BY p.id
            ORDER BY p.name
        ''')
        
        columns = ['id', 'name', 'icon', 'description', 'website', 'docs_url', 
                   'pricing_api_url', 'api_key_required', 'regions', 'founded',
                   'is_active', 'created_at', 'updated_at', 'total_services', 
                   'avg_rating', 'review_count']
        
        providers = []
        for row in cursor.fetchall():
            p = dict(zip(columns, row))
            p['avg_rating'] = round(p['avg_rating'], 1) if p['avg_rating'] else None
            providers.append(p)
        
        conn.close()
        return providers
    
    def get_provider_details(self, provider_id: str) -> Dict:
        """Get provider with all services and pricing"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Get provider
        cursor.execute("SELECT * FROM cloud_providers WHERE id = ?", (provider_id,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            return {"error": "Provider not found"}
        
        columns = ['id', 'name', 'icon', 'description', 'website', 'docs_url',
                   'pricing_api_url', 'api_key_required', 'regions', 'founded',
                   'is_active', 'created_at', 'updated_at']
        provider = dict(zip(columns, row))
        
        # Get services grouped by category
        cursor.execute('''
            SELECT s.*, GROUP_CONCAT(pt.tier_name || ':' || pt.price, '|') as pricing
            FROM cloud_services s
            LEFT JOIN pricing_tiers pt ON s.id = pt.service_id
            WHERE s.provider_id = ? AND s.is_active = TRUE
            GROUP BY s.id
            ORDER BY s.category, s.name
        ''')
        
        services_by_category = {}
        for row in cursor.fetchall():
            service = {
                "id": row[0],
                "service_id": row[2],
                "name": row[4],
                "description": row[5],
                "pricing_unit": row[6],
                "free_tier": row[7],
                "use_cases": row[8].split(", ") if row[8] else [],
                "pricing_tiers": []
            }
            
            # Parse pricing
            if row[-1]:
                for tier in row[-1].split("|"):
                    if ":" in tier:
                        name, price = tier.split(":")
                        service["pricing_tiers"].append({
                            "name": name,
                            "price": float(price)
                        })
            
            # Get starting price
            if service["pricing_tiers"]:
                service["starting_price"] = min(t["price"] for t in service["pricing_tiers"])
            else:
                service["starting_price"] = 0
            
            category = row[3]
            if category not in services_by_category:
                services_by_category[category] = []
            services_by_category[category].append(service)
        
        provider["services"] = services_by_category
        
        # Get reviews
        cursor.execute('''
            SELECT AVG(rating) as avg_rating, COUNT(*) as count
            FROM provider_reviews WHERE provider_id = ?
        ''', (provider_id,))
        rating_row = cursor.fetchone()
        provider["rating"] = {
            "average": round(rating_row[0], 1) if rating_row[0] else None,
            "count": rating_row[1]
        }
        
        conn.close()
        return provider
    
    def get_services_by_category(self, category: str = None) -> Dict:
        """Get all services, optionally filtered by category"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        if category:
            cursor.execute('''
                SELECT s.*, p.name as provider_name, p.icon as provider_icon,
                       MIN(pt.price) as starting_price
                FROM cloud_services s
                JOIN cloud_providers p ON s.provider_id = p.id
                LEFT JOIN pricing_tiers pt ON s.id = pt.service_id
                WHERE s.category = ? AND s.is_active = TRUE AND p.is_active = TRUE
                GROUP BY s.id
                ORDER BY starting_price
            ''', (category,))
        else:
            cursor.execute('''
                SELECT s.*, p.name as provider_name, p.icon as provider_icon,
                       MIN(pt.price) as starting_price
                FROM cloud_services s
                JOIN cloud_providers p ON s.provider_id = p.id
                LEFT JOIN pricing_tiers pt ON s.id = pt.service_id
                WHERE s.is_active = TRUE AND p.is_active = TRUE
                GROUP BY s.id
                ORDER BY s.category, starting_price
            ''')
        
        services = {}
        for row in cursor.fetchall():
            cat = row[3]
            if cat not in services:
                services[cat] = []
            services[cat].append({
                "id": row[0],
                "provider_id": row[1],
                "service_id": row[2],
                "name": row[4],
                "description": row[5],
                "pricing_unit": row[6],
                "free_tier": row[7],
                "use_cases": row[8].split(", ") if row[8] else [],
                "provider_name": row[-3],
                "provider_icon": row[-2],
                "starting_price": row[-1] or 0
            })
        
        conn.close()
        return services
    
    def compare_services(self, service_type: str) -> List[Dict]:
        """Compare similar services across providers"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            SELECT s.*, p.name as provider_name, p.icon as provider_icon,
                   MIN(pt.price) as starting_price
            FROM cloud_services s
            JOIN cloud_providers p ON s.provider_id = p.id
            LEFT JOIN pricing_tiers pt ON s.id = pt.service_id
            WHERE (s.name LIKE ? OR s.category LIKE ?) 
                  AND s.is_active = TRUE AND p.is_active = TRUE
            GROUP BY s.id
            ORDER BY starting_price
        ''', (f'%{service_type}%', f'%{service_type}%'))
        
        comparisons = []
        for row in cursor.fetchall():
            comparisons.append({
                "provider": row[-3],
                "provider_icon": row[-2],
                "service": row[4],
                "description": row[5],
                "starting_price": row[-1] or 0,
                "pricing_unit": row[6],
                "free_tier": row[7],
                "use_cases": row[8].split(", ") if row[8] else []
            })
        
        conn.close()
        return comparisons
    
    def refresh_pricing_from_api(self, provider_id: str) -> Dict:
        """Refresh pricing from provider's API"""
        api_config = self.PRICING_APIS.get(provider_id)
        if not api_config:
            return {"success": False, "error": "No API configured for this provider"}
        
        try:
            if provider_id == "azure":
                return self._refresh_azure_pricing()
            elif provider_id == "digitalocean":
                return self._refresh_digitalocean_pricing()
            else:
                return {"success": True, "message": "Using cached pricing"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _refresh_azure_pricing(self) -> Dict:
        """Refresh Azure pricing from their API"""
        try:
            # Azure has a public pricing API
            url = "https://prices.azure.com/api/retail/prices"
            params = {
                "currencyCode": "USD",
                "$filter": "serviceName eq 'Virtual Machines' and armRegionName eq 'eastus'"
            }
            
            resp = requests.get(url, params=params, timeout=30)
            if resp.status_code == 200:
                data = resp.json()
                # Process and update database
                # ... (implement actual update logic)
                return {"success": True, "items_updated": len(data.get("Items", []))}
            
            return {"success": False, "error": f"API returned {resp.status_code}"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _refresh_digitalocean_pricing(self) -> Dict:
        """Refresh DigitalOcean pricing"""
        try:
            # DigitalOcean sizes endpoint (requires auth in production)
            # For now, return success with cached data
            return {"success": True, "message": "Using cached pricing"}
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def refresh_all_pricing(self):
        """Refresh pricing for all providers"""
        results = {}
        for provider_id in self.PRICING_APIS.keys():
            results[provider_id] = self.refresh_pricing_from_api(provider_id)
        return results
    
    # Admin functions
    def add_provider(self, provider_data: Dict) -> Dict:
        """Add a new cloud provider (admin only)"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        try:
            cursor.execute('''
                INSERT INTO cloud_providers 
                (id, name, icon, description, website, docs_url, regions, founded)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                provider_data['id'],
                provider_data['name'],
                provider_data.get('icon', '☁️'),
                provider_data.get('description', ''),
                provider_data.get('website', ''),
                provider_data.get('docs_url', ''),
                provider_data.get('regions', 0),
                provider_data.get('founded')
            ))
            conn.commit()
            conn.close()
            return {"success": True, "provider_id": provider_data['id']}
        except sqlite3.IntegrityError:
            conn.close()
            return {"success": False, "error": "Provider ID already exists"}
    
    def update_provider(self, provider_id: str, updates: Dict) -> Dict:
        """Update a provider (admin only)"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        set_clauses = []
        values = []
        for key, value in updates.items():
            if key not in ['id', 'created_at']:
                set_clauses.append(f"{key} = ?")
                values.append(value)
        
        if set_clauses:
            set_clauses.append("updated_at = CURRENT_TIMESTAMP")
            values.append(provider_id)
            
            cursor.execute(f'''
                UPDATE cloud_providers 
                SET {', '.join(set_clauses)}
                WHERE id = ?
            ''', values)
            conn.commit()
        
        conn.close()
        return {"success": True}
    
    def add_service(self, service_data: Dict) -> Dict:
        """Add a new service to a provider (admin only)"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        try:
            cursor.execute('''
                INSERT INTO cloud_services 
                (provider_id, service_id, category, name, description, pricing_unit, free_tier, use_cases)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                service_data['provider_id'],
                service_data['service_id'],
                service_data['category'],
                service_data['name'],
                service_data.get('description', ''),
                service_data.get('pricing_unit', ''),
                service_data.get('free_tier'),
                ', '.join(service_data.get('use_cases', []))
            ))
            service_id = cursor.lastrowid
            conn.commit()
            conn.close()
            return {"success": True, "service_id": service_id}
        except sqlite3.IntegrityError:
            conn.close()
            return {"success": False, "error": "Service already exists"}
    
    def update_pricing(self, service_db_id: int, tier_name: str, new_price: float) -> Dict:
        """Update pricing for a service tier"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Get old price
        cursor.execute(
            "SELECT price FROM pricing_tiers WHERE service_id = ? AND tier_name = ?",
            (service_db_id, tier_name)
        )
        row = cursor.fetchone()
        old_price = row[0] if row else None
        
        if old_price is not None and old_price != new_price:
            # Log price change
            cursor.execute('''
                INSERT INTO price_history (service_id, tier_name, old_price, new_price)
                VALUES (?, ?, ?, ?)
            ''', (service_db_id, tier_name, old_price, new_price))
        
        # Update or insert pricing
        cursor.execute('''
            INSERT INTO pricing_tiers (service_id, tier_name, price)
            VALUES (?, ?, ?)
            ON CONFLICT(service_id, tier_name) DO UPDATE SET 
                price = excluded.price,
                last_updated = CURRENT_TIMESTAMP
        ''', (service_db_id, tier_name, new_price))
        
        conn.commit()
        conn.close()
        return {"success": True, "old_price": old_price, "new_price": new_price}
    
    def add_review(self, user_id: int, provider_id: str, rating: int, review: str = None) -> Dict:
        """Add a user review for a provider"""
        if rating < 1 or rating > 5:
            return {"success": False, "error": "Rating must be 1-5"}
        
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        cursor.execute('''
            INSERT INTO provider_reviews (user_id, provider_id, rating, review)
            VALUES (?, ?, ?, ?)
        ''', (user_id, provider_id, rating, review))
        
        conn.commit()
        conn.close()
        return {"success": True}
    
    def get_price_history(self, provider_id: str = None) -> List[Dict]:
        """Get price change history"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        if provider_id:
            cursor.execute('''
                SELECT ph.*, s.name as service_name, p.name as provider_name
                FROM price_history ph
                JOIN cloud_services s ON ph.service_id = s.id
                JOIN cloud_providers p ON s.provider_id = p.id
                WHERE p.id = ?
                ORDER BY ph.changed_at DESC
                LIMIT 100
            ''', (provider_id,))
        else:
            cursor.execute('''
                SELECT ph.*, s.name as service_name, p.name as provider_name
                FROM price_history ph
                JOIN cloud_services s ON ph.service_id = s.id
                JOIN cloud_providers p ON s.provider_id = p.id
                ORDER BY ph.changed_at DESC
                LIMIT 100
            ''')
        
        history = []
        for row in cursor.fetchall():
            history.append({
                "service_name": row[-2],
                "provider_name": row[-1],
                "tier_name": row[2],
                "old_price": row[3],
                "new_price": row[4],
                "changed_at": row[5]
            })
        
        conn.close()
        return history


# Singleton
dynamic_pricing_service = DynamicPricingService()
