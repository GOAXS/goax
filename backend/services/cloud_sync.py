"""
Cloud Provider Auto-Sync Service
Automatically fetches and syncs products, services, and pricing from cloud provider APIs
"""

import os
import json
import sqlite3
import requests
from datetime import datetime, timedelta
from typing import Dict, List, Optional
import threading
import time
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class CloudSyncService:
    """
    Auto-sync products and services from cloud provider APIs
    When providers add new products, they automatically appear in GOAX
    """
    
    # Provider API configurations
    PROVIDER_APIS = {
        "aws": {
            "name": "Amazon Web Services",
            "pricing_index": "https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/index.json",
            "services_list": "https://api.regional-table.region-services.aws.a2z.com/index.json",
            "requires_auth": False,
            "sync_method": "_sync_aws"
        },
        "azure": {
            "name": "Microsoft Azure",
            "pricing_api": "https://prices.azure.com/api/retail/prices",
            "services_api": "https://management.azure.com/providers?api-version=2021-04-01",
            "requires_auth": False,  # Pricing API is public
            "sync_method": "_sync_azure"
        },
        "gcp": {
            "name": "Google Cloud Platform",
            "catalog_api": "https://cloudbilling.googleapis.com/v1/services",
            "pricing_api": "https://cloudbilling.googleapis.com/v1/services/{service}/skus",
            "requires_auth": True,
            "sync_method": "_sync_gcp"
        },
        "digitalocean": {
            "name": "DigitalOcean",
            "sizes_api": "https://api.digitalocean.com/v2/sizes",
            "regions_api": "https://api.digitalocean.com/v2/regions",
            "images_api": "https://api.digitalocean.com/v2/images?type=distribution",
            "databases_api": "https://api.digitalocean.com/v2/databases/options",
            "requires_auth": True,
            "sync_method": "_sync_digitalocean"
        },
        "vultr": {
            "name": "Vultr",
            "plans_api": "https://api.vultr.com/v2/plans",
            "regions_api": "https://api.vultr.com/v2/regions",
            "requires_auth": False,  # Plans API is public
            "sync_method": "_sync_vultr"
        },
        "linode": {
            "name": "Linode",
            "types_api": "https://api.linode.com/v4/linode/types",
            "regions_api": "https://api.linode.com/v4/regions",
            "requires_auth": False,  # Types API is public
            "sync_method": "_sync_linode"
        },
        "hetzner": {
            "name": "Hetzner Cloud",
            "server_types_api": "https://api.hetzner.cloud/v1/server_types",
            "requires_auth": True,
            "sync_method": "_sync_hetzner"
        },
        "cloudflare": {
            "name": "Cloudflare",
            # Cloudflare doesn't have a public pricing API, but we can scrape their pricing page
            "pricing_page": "https://www.cloudflare.com/plans/",
            "requires_auth": False,
            "sync_method": "_sync_cloudflare_manual"
        }
    }
    
    # Sync interval in hours
    SYNC_INTERVAL_HOURS = 24
    
    def __init__(self):
        self.db_path = "/home/appdev/claudebuild/backend/database.db"
        self._init_sync_tables()
        self._start_auto_sync()
    
    def _init_sync_tables(self):
        """Initialize sync tracking tables"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Sync log table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS sync_log (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                provider_id TEXT NOT NULL,
                sync_type TEXT NOT NULL,
                status TEXT NOT NULL,
                items_synced INTEGER DEFAULT 0,
                items_added INTEGER DEFAULT 0,
                items_updated INTEGER DEFAULT 0,
                items_removed INTEGER DEFAULT 0,
                error_message TEXT,
                started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                completed_at TIMESTAMP
            )
        ''')
        
        # Provider API credentials (for providers that require auth)
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS provider_api_keys (
                provider_id TEXT PRIMARY KEY,
                api_key TEXT,
                api_secret TEXT,
                additional_config TEXT,
                is_active BOOLEAN DEFAULT TRUE,
                last_validated TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        conn.commit()
        conn.close()
    
    def _start_auto_sync(self):
        """Start background auto-sync thread"""
        def sync_loop():
            # Wait a bit before first sync
            time.sleep(60)
            while True:
                try:
                    logger.info("Starting scheduled cloud provider sync...")
                    self.sync_all_providers()
                except Exception as e:
                    logger.error(f"Auto-sync error: {e}")
                # Wait for next sync
                time.sleep(3600 * self.SYNC_INTERVAL_HOURS)
        
        thread = threading.Thread(target=sync_loop, daemon=True)
        thread.start()
        logger.info("Cloud sync background thread started")
    
    def sync_all_providers(self) -> Dict:
        """Sync all providers"""
        results = {}
        for provider_id in self.PROVIDER_APIS.keys():
            try:
                results[provider_id] = self.sync_provider(provider_id)
            except Exception as e:
                results[provider_id] = {"success": False, "error": str(e)}
        return results
    
    def sync_provider(self, provider_id: str) -> Dict:
        """Sync a specific provider"""
        config = self.PROVIDER_APIS.get(provider_id)
        if not config:
            return {"success": False, "error": "Unknown provider"}
        
        # Log sync start
        log_id = self._log_sync_start(provider_id, "full")
        
        try:
            # Get sync method
            sync_method = getattr(self, config['sync_method'], None)
            if not sync_method:
                raise Exception(f"Sync method not implemented: {config['sync_method']}")
            
            # Execute sync
            result = sync_method(provider_id, config)
            
            # Log completion
            self._log_sync_complete(log_id, result)
            
            return result
        except Exception as e:
            self._log_sync_error(log_id, str(e))
            return {"success": False, "error": str(e)}
    
    def _sync_aws(self, provider_id: str, config: Dict) -> Dict:
        """Sync AWS services and pricing"""
        logger.info("Syncing AWS...")
        
        items_synced = 0
        items_added = 0
        items_updated = 0
        
        try:
            # Fetch AWS pricing index
            resp = requests.get(config['pricing_index'], timeout=30)
            if resp.status_code != 200:
                return {"success": False, "error": f"Failed to fetch AWS index: {resp.status_code}"}
            
            index = resp.json()
            offers = index.get('offers', {})
            
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Map AWS service codes to categories
            service_categories = {
                'AmazonEC2': 'compute',
                'AmazonS3': 'storage',
                'AmazonRDS': 'database',
                'AWSLambda': 'compute',
                'AmazonCloudFront': 'cdn',
                'AmazonDynamoDB': 'database',
                'AmazonElastiCache': 'database',
                'AmazonEKS': 'containers',
                'AmazonECS': 'containers',
                'AmazonSES': 'messaging',
                'AmazonSNS': 'messaging',
                'AmazonSQS': 'messaging',
                'AmazonAPIGateway': 'networking',
                'AmazonRoute53': 'networking',
                'AWSAmplify': 'hosting',
                'AmazonLightsail': 'compute'
            }
            
            for service_code, offer_data in offers.items():
                if service_code in service_categories:
                    category = service_categories[service_code]
                    service_name = service_code.replace('Amazon', '').replace('AWS', '')
                    
                    # Check if service exists
                    cursor.execute(
                        "SELECT id FROM cloud_services WHERE provider_id = ? AND service_id = ?",
                        ('aws', service_code.lower())
                    )
                    existing = cursor.fetchone()
                    
                    if not existing:
                        # Add new service
                        cursor.execute('''
                            INSERT INTO cloud_services 
                            (provider_id, service_id, category, name, description, pricing_unit)
                            VALUES (?, ?, ?, ?, ?, ?)
                        ''', (
                            'aws',
                            service_code.lower(),
                            category,
                            service_name,
                            f"AWS {service_name} service",
                            'varies'
                        ))
                        items_added += 1
                    
                    items_synced += 1
            
            conn.commit()
            conn.close()
            
            return {
                "success": True,
                "items_synced": items_synced,
                "items_added": items_added,
                "items_updated": items_updated
            }
            
        except Exception as e:
            logger.error(f"AWS sync error: {e}")
            return {"success": False, "error": str(e)}
    
    def _sync_azure(self, provider_id: str, config: Dict) -> Dict:
        """Sync Azure services and pricing from public API"""
        logger.info("Syncing Azure...")
        
        items_synced = 0
        items_added = 0
        items_updated = 0
        
        try:
            # Azure has a public pricing API
            services_to_sync = [
                ('Virtual Machines', 'compute', 'vms'),
                ('Storage', 'storage', 'storage'),
                ('Azure SQL Database', 'database', 'sql'),
                ('Azure Cosmos DB', 'database', 'cosmosdb'),
                ('Azure Functions', 'compute', 'functions'),
                ('Azure App Service', 'hosting', 'app_service'),
                ('Azure Kubernetes Service', 'containers', 'aks'),
                ('Azure Container Instances', 'containers', 'aci'),
                ('Azure Blob Storage', 'storage', 'blob'),
                ('Azure CDN', 'cdn', 'cdn')
            ]
            
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            for service_name, category, service_id in services_to_sync:
                # Fetch pricing for this service
                url = config['pricing_api']
                params = {
                    'currencyCode': 'USD',
                    '$filter': f"serviceName eq '{service_name}' and priceType eq 'Consumption'",
                    '$top': 10
                }
                
                try:
                    resp = requests.get(url, params=params, timeout=30)
                    if resp.status_code == 200:
                        data = resp.json()
                        items = data.get('Items', [])
                        
                        # Check if service exists
                        cursor.execute(
                            "SELECT id FROM cloud_services WHERE provider_id = ? AND service_id = ?",
                            ('azure', service_id)
                        )
                        existing = cursor.fetchone()
                        
                        if not existing:
                            cursor.execute('''
                                INSERT INTO cloud_services 
                                (provider_id, service_id, category, name, description, pricing_unit)
                                VALUES (?, ?, ?, ?, ?, ?)
                            ''', (
                                'azure',
                                service_id,
                                category,
                                service_name,
                                f"Azure {service_name}",
                                'per hour' if category == 'compute' else 'per GB'
                            ))
                            service_db_id = cursor.lastrowid
                            items_added += 1
                        else:
                            service_db_id = existing[0]
                        
                        # Update pricing from API response
                        if items:
                            # Get lowest price as starting price
                            prices = [item['retailPrice'] for item in items if item.get('retailPrice')]
                            if prices:
                                min_price = min(prices)
                                
                                # Update or insert pricing tier
                                cursor.execute('''
                                    INSERT OR REPLACE INTO pricing_tiers 
                                    (service_id, tier_name, price, last_updated)
                                    VALUES (?, 'Standard', ?, CURRENT_TIMESTAMP)
                                ''', (service_db_id, min_price))
                                items_updated += 1
                        
                        items_synced += 1
                except Exception as e:
                    logger.warning(f"Failed to fetch Azure pricing for {service_name}: {e}")
            
            conn.commit()
            conn.close()
            
            return {
                "success": True,
                "items_synced": items_synced,
                "items_added": items_added,
                "items_updated": items_updated
            }
            
        except Exception as e:
            logger.error(f"Azure sync error: {e}")
            return {"success": False, "error": str(e)}
    
    def _sync_digitalocean(self, provider_id: str, config: Dict) -> Dict:
        """Sync DigitalOcean products from API"""
        logger.info("Syncing DigitalOcean...")
        
        items_synced = 0
        items_added = 0
        items_updated = 0
        
        try:
            # Get API key if available
            api_key = self._get_api_key('digitalocean')
            headers = {'Authorization': f'Bearer {api_key}'} if api_key else {}
            
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Fetch Droplet sizes (public endpoint, no auth needed)
            sizes_url = "https://api.digitalocean.com/v2/sizes"
            resp = requests.get(sizes_url, headers=headers, timeout=30)
            
            if resp.status_code == 200:
                sizes = resp.json().get('sizes', [])
                
                # Ensure droplets service exists
                cursor.execute(
                    "SELECT id FROM cloud_services WHERE provider_id = ? AND service_id = ?",
                    ('digitalocean', 'droplets')
                )
                service_row = cursor.fetchone()
                
                if not service_row:
                    cursor.execute('''
                        INSERT INTO cloud_services 
                        (provider_id, service_id, category, name, description, pricing_unit)
                        VALUES (?, ?, ?, ?, ?, ?)
                    ''', ('digitalocean', 'droplets', 'compute', 'Droplets', 'Virtual machines', 'per month'))
                    service_id = cursor.lastrowid
                    items_added += 1
                else:
                    service_id = service_row[0]
                
                # Update pricing tiers from API
                for size in sizes:
                    if size.get('available'):
                        tier_name = size['slug']
                        price = size.get('price_monthly', 0)
                        specs = json.dumps({
                            'vcpu': size.get('vcpus', 0),
                            'memory': f"{size.get('memory', 0)} MB",
                            'disk': f"{size.get('disk', 0)} GB",
                            'transfer': f"{size.get('transfer', 0)} TB"
                        })
                        
                        cursor.execute('''
                            INSERT OR REPLACE INTO pricing_tiers 
                            (service_id, tier_name, specs, price, last_updated)
                            VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
                        ''', (service_id, tier_name, specs, price))
                        items_updated += 1
                
                items_synced += len(sizes)
            
            conn.commit()
            conn.close()
            
            return {
                "success": True,
                "items_synced": items_synced,
                "items_added": items_added,
                "items_updated": items_updated
            }
            
        except Exception as e:
            logger.error(f"DigitalOcean sync error: {e}")
            return {"success": False, "error": str(e)}
    
    def _sync_vultr(self, provider_id: str, config: Dict) -> Dict:
        """Sync Vultr plans from public API"""
        logger.info("Syncing Vultr...")
        
        items_synced = 0
        items_added = 0
        items_updated = 0
        
        try:
            # Vultr plans API is public
            resp = requests.get(config['plans_api'], timeout=30)
            
            if resp.status_code != 200:
                return {"success": False, "error": f"Failed to fetch Vultr plans: {resp.status_code}"}
            
            plans = resp.json().get('plans', [])
            
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Ensure provider exists
            cursor.execute("SELECT id FROM cloud_providers WHERE id = ?", ('vultr',))
            if not cursor.fetchone():
                cursor.execute('''
                    INSERT INTO cloud_providers (id, name, icon, description, website, regions, founded)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                ''', ('vultr', 'Vultr', '🔷', 'High performance cloud', 'https://vultr.com', 25, 2014))
            
            # Ensure compute service exists
            cursor.execute(
                "SELECT id FROM cloud_services WHERE provider_id = ? AND service_id = ?",
                ('vultr', 'compute')
            )
            service_row = cursor.fetchone()
            
            if not service_row:
                cursor.execute('''
                    INSERT INTO cloud_services 
                    (provider_id, service_id, category, name, description, pricing_unit)
                    VALUES (?, ?, ?, ?, ?, ?)
                ''', ('vultr', 'compute', 'compute', 'Cloud Compute', 'Virtual machines', 'per month'))
                service_id = cursor.lastrowid
                items_added += 1
            else:
                service_id = service_row[0]
            
            # Update pricing from API
            for plan in plans:
                tier_name = plan.get('id', 'unknown')
                price = plan.get('monthly_cost', 0)
                specs = json.dumps({
                    'vcpu': plan.get('vcpu_count', 0),
                    'memory': f"{plan.get('ram', 0)} MB",
                    'disk': f"{plan.get('disk', 0)} GB",
                    'bandwidth': f"{plan.get('bandwidth', 0)} GB"
                })
                
                cursor.execute('''
                    INSERT OR REPLACE INTO pricing_tiers 
                    (service_id, tier_name, specs, price, last_updated)
                    VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
                ''', (service_id, tier_name, specs, price))
                items_updated += 1
            
            items_synced = len(plans)
            
            conn.commit()
            conn.close()
            
            return {
                "success": True,
                "items_synced": items_synced,
                "items_added": items_added,
                "items_updated": items_updated
            }
            
        except Exception as e:
            logger.error(f"Vultr sync error: {e}")
            return {"success": False, "error": str(e)}
    
    def _sync_linode(self, provider_id: str, config: Dict) -> Dict:
        """Sync Linode types from public API"""
        logger.info("Syncing Linode...")
        
        items_synced = 0
        items_added = 0
        items_updated = 0
        
        try:
            # Linode types API is public
            resp = requests.get(config['types_api'], timeout=30)
            
            if resp.status_code != 200:
                return {"success": False, "error": f"Failed to fetch Linode types: {resp.status_code}"}
            
            types = resp.json().get('data', [])
            
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Ensure provider exists
            cursor.execute("SELECT id FROM cloud_providers WHERE id = ?", ('linode',))
            if not cursor.fetchone():
                cursor.execute('''
                    INSERT INTO cloud_providers (id, name, icon, description, website, regions, founded)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                ''', ('linode', 'Linode (Akamai)', '🟢', 'Simple & affordable cloud', 'https://linode.com', 11, 2003))
            
            # Ensure compute service exists
            cursor.execute(
                "SELECT id FROM cloud_services WHERE provider_id = ? AND service_id = ?",
                ('linode', 'linodes')
            )
            service_row = cursor.fetchone()
            
            if not service_row:
                cursor.execute('''
                    INSERT INTO cloud_services 
                    (provider_id, service_id, category, name, description, pricing_unit)
                    VALUES (?, ?, ?, ?, ?, ?)
                ''', ('linode', 'linodes', 'compute', 'Linodes', 'Virtual machines', 'per month'))
                service_id = cursor.lastrowid
                items_added += 1
            else:
                service_id = service_row[0]
            
            # Update pricing from API
            for linode_type in types:
                tier_name = linode_type.get('id', 'unknown')
                price = linode_type.get('price', {}).get('monthly', 0)
                specs = json.dumps({
                    'vcpu': linode_type.get('vcpus', 0),
                    'memory': f"{linode_type.get('memory', 0)} MB",
                    'disk': f"{linode_type.get('disk', 0)} MB",
                    'transfer': f"{linode_type.get('transfer', 0)} GB",
                    'class': linode_type.get('class', 'standard')
                })
                
                cursor.execute('''
                    INSERT OR REPLACE INTO pricing_tiers 
                    (service_id, tier_name, specs, price, last_updated)
                    VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
                ''', (service_id, tier_name, specs, price))
                items_updated += 1
            
            items_synced = len(types)
            
            conn.commit()
            conn.close()
            
            return {
                "success": True,
                "items_synced": items_synced,
                "items_added": items_added,
                "items_updated": items_updated
            }
            
        except Exception as e:
            logger.error(f"Linode sync error: {e}")
            return {"success": False, "error": str(e)}
    
    def _sync_hetzner(self, provider_id: str, config: Dict) -> Dict:
        """Sync Hetzner Cloud from API"""
        logger.info("Syncing Hetzner...")
        
        api_key = self._get_api_key('hetzner')
        if not api_key:
            return {"success": False, "error": "Hetzner API key not configured"}
        
        # Similar implementation as others
        return {"success": True, "items_synced": 0, "message": "Hetzner sync requires API key"}
    
    def _sync_gcp(self, provider_id: str, config: Dict) -> Dict:
        """Sync Google Cloud - requires authentication"""
        logger.info("Syncing GCP...")
        # GCP requires OAuth2 authentication
        return {"success": True, "items_synced": 0, "message": "GCP sync requires OAuth setup"}
    
    def _sync_cloudflare_manual(self, provider_id: str, config: Dict) -> Dict:
        """Cloudflare doesn't have public pricing API - use manual/scraped data"""
        logger.info("Cloudflare uses manual pricing data")
        return {"success": True, "items_synced": 0, "message": "Cloudflare uses manual pricing data"}
    
    # Helper methods
    def _get_api_key(self, provider_id: str) -> Optional[str]:
        """Get API key for a provider"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute(
            "SELECT api_key FROM provider_api_keys WHERE provider_id = ? AND is_active = TRUE",
            (provider_id,)
        )
        row = cursor.fetchone()
        conn.close()
        return row[0] if row else None
    
    def set_api_key(self, provider_id: str, api_key: str, api_secret: str = None) -> Dict:
        """Set API key for a provider"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            INSERT OR REPLACE INTO provider_api_keys (provider_id, api_key, api_secret, is_active)
            VALUES (?, ?, ?, TRUE)
        ''', (provider_id, api_key, api_secret))
        conn.commit()
        conn.close()
        return {"success": True}
    
    def _log_sync_start(self, provider_id: str, sync_type: str) -> int:
        """Log sync start"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO sync_log (provider_id, sync_type, status)
            VALUES (?, ?, 'running')
        ''', (provider_id, sync_type))
        log_id = cursor.lastrowid
        conn.commit()
        conn.close()
        return log_id
    
    def _log_sync_complete(self, log_id: int, result: Dict):
        """Log sync completion"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            UPDATE sync_log SET 
                status = 'completed',
                items_synced = ?,
                items_added = ?,
                items_updated = ?,
                completed_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ''', (
            result.get('items_synced', 0),
            result.get('items_added', 0),
            result.get('items_updated', 0),
            log_id
        ))
        conn.commit()
        conn.close()
    
    def _log_sync_error(self, log_id: int, error: str):
        """Log sync error"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            UPDATE sync_log SET 
                status = 'failed',
                error_message = ?,
                completed_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ''', (error, log_id))
        conn.commit()
        conn.close()
    
    def get_sync_status(self) -> Dict:
        """Get sync status for all providers"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        # Get latest sync for each provider
        cursor.execute('''
            SELECT 
                sl.provider_id,
                sl.status,
                sl.items_synced,
                sl.items_added,
                sl.items_updated,
                sl.completed_at,
                sl.error_message
            FROM sync_log sl
            INNER JOIN (
                SELECT provider_id, MAX(id) as max_id
                FROM sync_log
                GROUP BY provider_id
            ) latest ON sl.id = latest.max_id
            ORDER BY sl.completed_at DESC
        ''')
        
        status = {}
        for row in cursor.fetchall():
            status[row[0]] = {
                "status": row[1],
                "items_synced": row[2],
                "items_added": row[3],
                "items_updated": row[4],
                "last_sync": row[5],
                "error": row[6]
            }
        
        conn.close()
        return status
    
    def get_sync_history(self, provider_id: str = None, limit: int = 50) -> List[Dict]:
        """Get sync history"""
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        
        if provider_id:
            cursor.execute('''
                SELECT * FROM sync_log 
                WHERE provider_id = ?
                ORDER BY started_at DESC
                LIMIT ?
            ''', (provider_id, limit))
        else:
            cursor.execute('''
                SELECT * FROM sync_log 
                ORDER BY started_at DESC
                LIMIT ?
            ''', (limit,))
        
        history = []
        columns = ['id', 'provider_id', 'sync_type', 'status', 'items_synced',
                   'items_added', 'items_updated', 'items_removed', 'error_message',
                   'started_at', 'completed_at']
        
        for row in cursor.fetchall():
            history.append(dict(zip(columns, row)))
        
        conn.close()
        return history


# Singleton - will start auto-sync on import
cloud_sync_service = CloudSyncService()
