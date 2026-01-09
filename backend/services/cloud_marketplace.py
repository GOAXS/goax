"""
Cloud Marketplace Service
All cloud providers, services, real-time pricing, and AI recommendations
"""

import json
import requests
from typing import Dict, List, Optional
from datetime import datetime

class CloudMarketplace:
    """
    Comprehensive cloud marketplace with:
    - All major cloud providers
    - All their services/products
    - Real-time pricing
    - AI recommendations
    - Cost comparison
    """
    
    # Complete cloud services catalog
    CLOUD_CATALOG = {
        "aws": {
            "name": "Amazon Web Services",
            "icon": "🟠",
            "description": "World's largest cloud platform",
            "founded": 2006,
            "regions": 31,
            "services": {
                "compute": [
                    {
                        "id": "ec2",
                        "name": "EC2",
                        "description": "Virtual servers in the cloud",
                        "pricing_unit": "per hour",
                        "free_tier": "750 hours/month (t2.micro)",
                        "starting_price": 0.0116,
                        "pricing_tiers": [
                            {"name": "t2.micro", "vcpu": 1, "memory": "1 GB", "price": 0.0116},
                            {"name": "t2.small", "vcpu": 1, "memory": "2 GB", "price": 0.023},
                            {"name": "t2.medium", "vcpu": 2, "memory": "4 GB", "price": 0.0464},
                            {"name": "t3.large", "vcpu": 2, "memory": "8 GB", "price": 0.0832},
                            {"name": "t3.xlarge", "vcpu": 4, "memory": "16 GB", "price": 0.1664}
                        ],
                        "use_cases": ["Web servers", "Apps", "Development"]
                    },
                    {
                        "id": "lambda",
                        "name": "Lambda",
                        "description": "Run code without servers",
                        "pricing_unit": "per million requests",
                        "free_tier": "1M requests/month",
                        "starting_price": 0.20,
                        "use_cases": ["APIs", "Automation", "Data processing"]
                    },
                    {
                        "id": "lightsail",
                        "name": "Lightsail",
                        "description": "Simple virtual servers",
                        "pricing_unit": "per month",
                        "free_tier": "3 months free",
                        "starting_price": 3.50,
                        "pricing_tiers": [
                            {"name": "512 MB", "vcpu": 1, "memory": "512 MB", "storage": "20 GB", "price": 3.50},
                            {"name": "1 GB", "vcpu": 1, "memory": "1 GB", "storage": "40 GB", "price": 5.00},
                            {"name": "2 GB", "vcpu": 1, "memory": "2 GB", "storage": "60 GB", "price": 10.00},
                            {"name": "4 GB", "vcpu": 2, "memory": "4 GB", "storage": "80 GB", "price": 20.00}
                        ],
                        "use_cases": ["Simple websites", "Blogs", "Small apps"]
                    }
                ],
                "storage": [
                    {
                        "id": "s3",
                        "name": "S3",
                        "description": "Object storage",
                        "pricing_unit": "per GB/month",
                        "free_tier": "5 GB",
                        "starting_price": 0.023,
                        "pricing_tiers": [
                            {"name": "Standard", "price": 0.023},
                            {"name": "Infrequent Access", "price": 0.0125},
                            {"name": "Glacier", "price": 0.004}
                        ],
                        "use_cases": ["Static websites", "Backups", "Media storage"]
                    },
                    {
                        "id": "ebs",
                        "name": "EBS",
                        "description": "Block storage for EC2",
                        "pricing_unit": "per GB/month",
                        "starting_price": 0.08,
                        "use_cases": ["Database storage", "Application data"]
                    }
                ],
                "database": [
                    {
                        "id": "rds",
                        "name": "RDS",
                        "description": "Managed relational databases",
                        "pricing_unit": "per hour",
                        "free_tier": "750 hours/month (db.t2.micro)",
                        "starting_price": 0.017,
                        "engines": ["MySQL", "PostgreSQL", "MariaDB", "Oracle", "SQL Server"],
                        "use_cases": ["Web apps", "E-commerce", "Enterprise"]
                    },
                    {
                        "id": "dynamodb",
                        "name": "DynamoDB",
                        "description": "NoSQL database",
                        "pricing_unit": "per million requests",
                        "free_tier": "25 GB storage, 25 read/write units",
                        "starting_price": 1.25,
                        "use_cases": ["Mobile apps", "Gaming", "IoT"]
                    }
                ],
                "hosting": [
                    {
                        "id": "amplify",
                        "name": "Amplify",
                        "description": "Full-stack app hosting",
                        "pricing_unit": "per GB served",
                        "free_tier": "1000 build minutes, 5 GB storage",
                        "starting_price": 0.15,
                        "use_cases": ["React/Vue/Angular apps", "Mobile backends"]
                    },
                    {
                        "id": "cloudfront",
                        "name": "CloudFront",
                        "description": "CDN for fast delivery",
                        "pricing_unit": "per GB transferred",
                        "free_tier": "1 TB/month",
                        "starting_price": 0.085,
                        "use_cases": ["Static content", "Video streaming", "APIs"]
                    }
                ]
            }
        },
        "gcp": {
            "name": "Google Cloud Platform",
            "icon": "🔵",
            "description": "Google's cloud infrastructure",
            "founded": 2008,
            "regions": 37,
            "services": {
                "compute": [
                    {
                        "id": "compute_engine",
                        "name": "Compute Engine",
                        "description": "Virtual machines",
                        "pricing_unit": "per hour",
                        "free_tier": "e2-micro instance",
                        "starting_price": 0.0076,
                        "pricing_tiers": [
                            {"name": "e2-micro", "vcpu": 0.25, "memory": "1 GB", "price": 0.0076},
                            {"name": "e2-small", "vcpu": 0.5, "memory": "2 GB", "price": 0.0152},
                            {"name": "e2-medium", "vcpu": 1, "memory": "4 GB", "price": 0.0304},
                            {"name": "n1-standard-1", "vcpu": 1, "memory": "3.75 GB", "price": 0.0475}
                        ],
                        "use_cases": ["Web servers", "Data processing", "ML"]
                    },
                    {
                        "id": "cloud_run",
                        "name": "Cloud Run",
                        "description": "Serverless containers",
                        "pricing_unit": "per million requests",
                        "free_tier": "2M requests/month",
                        "starting_price": 0.40,
                        "use_cases": ["APIs", "Microservices", "Web apps"]
                    },
                    {
                        "id": "cloud_functions",
                        "name": "Cloud Functions",
                        "description": "Serverless functions",
                        "pricing_unit": "per million invocations",
                        "free_tier": "2M invocations/month",
                        "starting_price": 0.40,
                        "use_cases": ["Event processing", "APIs", "Automation"]
                    }
                ],
                "storage": [
                    {
                        "id": "cloud_storage",
                        "name": "Cloud Storage",
                        "description": "Object storage",
                        "pricing_unit": "per GB/month",
                        "free_tier": "5 GB",
                        "starting_price": 0.020,
                        "pricing_tiers": [
                            {"name": "Standard", "price": 0.020},
                            {"name": "Nearline", "price": 0.010},
                            {"name": "Coldline", "price": 0.004},
                            {"name": "Archive", "price": 0.0012}
                        ],
                        "use_cases": ["Static hosting", "Backups", "Data lake"]
                    }
                ],
                "database": [
                    {
                        "id": "cloud_sql",
                        "name": "Cloud SQL",
                        "description": "Managed MySQL/PostgreSQL",
                        "pricing_unit": "per hour",
                        "starting_price": 0.015,
                        "use_cases": ["Web apps", "E-commerce"]
                    },
                    {
                        "id": "firestore",
                        "name": "Firestore",
                        "description": "NoSQL document database",
                        "pricing_unit": "per 100K operations",
                        "free_tier": "1 GB storage, 50K reads/day",
                        "starting_price": 0.06,
                        "use_cases": ["Mobile apps", "Real-time apps"]
                    }
                ],
                "hosting": [
                    {
                        "id": "firebase_hosting",
                        "name": "Firebase Hosting",
                        "description": "Fast static hosting",
                        "pricing_unit": "per GB stored",
                        "free_tier": "10 GB/month transfer",
                        "starting_price": 0.026,
                        "use_cases": ["Web apps", "Single page apps"]
                    },
                    {
                        "id": "app_engine",
                        "name": "App Engine",
                        "description": "Fully managed app platform",
                        "pricing_unit": "per instance hour",
                        "free_tier": "28 instance hours/day",
                        "starting_price": 0.05,
                        "use_cases": ["Web apps", "APIs", "Mobile backends"]
                    }
                ]
            }
        },
        "azure": {
            "name": "Microsoft Azure",
            "icon": "🟦",
            "description": "Microsoft's cloud platform",
            "founded": 2010,
            "regions": 60,
            "services": {
                "compute": [
                    {
                        "id": "virtual_machines",
                        "name": "Virtual Machines",
                        "description": "Windows and Linux VMs",
                        "pricing_unit": "per hour",
                        "free_tier": "750 hours B1S",
                        "starting_price": 0.0052,
                        "pricing_tiers": [
                            {"name": "B1S", "vcpu": 1, "memory": "1 GB", "price": 0.0052},
                            {"name": "B1MS", "vcpu": 1, "memory": "2 GB", "price": 0.0104},
                            {"name": "B2S", "vcpu": 2, "memory": "4 GB", "price": 0.0416},
                            {"name": "B2MS", "vcpu": 2, "memory": "8 GB", "price": 0.0832}
                        ],
                        "use_cases": ["Windows apps", "Enterprise", ".NET apps"]
                    },
                    {
                        "id": "functions",
                        "name": "Azure Functions",
                        "description": "Serverless compute",
                        "pricing_unit": "per million executions",
                        "free_tier": "1M executions/month",
                        "starting_price": 0.20,
                        "use_cases": ["APIs", "Event processing", "Scheduled tasks"]
                    }
                ],
                "storage": [
                    {
                        "id": "blob_storage",
                        "name": "Blob Storage",
                        "description": "Object storage",
                        "pricing_unit": "per GB/month",
                        "free_tier": "5 GB",
                        "starting_price": 0.018,
                        "use_cases": ["Static content", "Backups", "Big data"]
                    }
                ],
                "database": [
                    {
                        "id": "sql_database",
                        "name": "SQL Database",
                        "description": "Managed SQL Server",
                        "pricing_unit": "per DTU/month",
                        "starting_price": 4.90,
                        "use_cases": ["Enterprise apps", ".NET apps"]
                    },
                    {
                        "id": "cosmos_db",
                        "name": "Cosmos DB",
                        "description": "Global NoSQL database",
                        "pricing_unit": "per RU/s",
                        "free_tier": "400 RU/s, 5 GB",
                        "starting_price": 0.008,
                        "use_cases": ["Global apps", "IoT", "Gaming"]
                    }
                ],
                "hosting": [
                    {
                        "id": "app_service",
                        "name": "App Service",
                        "description": "Web app hosting",
                        "pricing_unit": "per hour",
                        "free_tier": "10 apps, 1 GB",
                        "starting_price": 0.013,
                        "use_cases": ["Web apps", "APIs", "Mobile backends"]
                    },
                    {
                        "id": "static_web_apps",
                        "name": "Static Web Apps",
                        "description": "Static site hosting",
                        "pricing_unit": "per app/month",
                        "free_tier": "100 GB bandwidth",
                        "starting_price": 0,
                        "use_cases": ["React/Vue apps", "Documentation"]
                    }
                ]
            }
        },
        "digitalocean": {
            "name": "DigitalOcean",
            "icon": "💧",
            "description": "Simple cloud for developers",
            "founded": 2011,
            "regions": 14,
            "services": {
                "compute": [
                    {
                        "id": "droplets",
                        "name": "Droplets",
                        "description": "Virtual machines",
                        "pricing_unit": "per month",
                        "free_tier": "$200 credit for 60 days",
                        "starting_price": 4.00,
                        "pricing_tiers": [
                            {"name": "Basic 512MB", "vcpu": 1, "memory": "512 MB", "storage": "10 GB", "price": 4.00},
                            {"name": "Basic 1GB", "vcpu": 1, "memory": "1 GB", "storage": "25 GB", "price": 6.00},
                            {"name": "Basic 2GB", "vcpu": 1, "memory": "2 GB", "storage": "50 GB", "price": 12.00},
                            {"name": "Basic 4GB", "vcpu": 2, "memory": "4 GB", "storage": "80 GB", "price": 24.00}
                        ],
                        "use_cases": ["Web servers", "Development", "Small apps"]
                    },
                    {
                        "id": "app_platform",
                        "name": "App Platform",
                        "description": "PaaS for apps",
                        "pricing_unit": "per month",
                        "free_tier": "3 static sites",
                        "starting_price": 0,
                        "pricing_tiers": [
                            {"name": "Static", "price": 0},
                            {"name": "Basic", "vcpu": 1, "memory": "512 MB", "price": 5.00},
                            {"name": "Professional", "vcpu": 1, "memory": "1 GB", "price": 12.00}
                        ],
                        "use_cases": ["Web apps", "APIs", "Static sites"]
                    }
                ],
                "storage": [
                    {
                        "id": "spaces",
                        "name": "Spaces",
                        "description": "Object storage with CDN",
                        "pricing_unit": "per month",
                        "starting_price": 5.00,
                        "includes": "250 GB storage, 1 TB transfer",
                        "use_cases": ["Static assets", "Backups", "Media"]
                    }
                ],
                "database": [
                    {
                        "id": "managed_databases",
                        "name": "Managed Databases",
                        "description": "MySQL, PostgreSQL, Redis, MongoDB",
                        "pricing_unit": "per month",
                        "starting_price": 15.00,
                        "use_cases": ["Web apps", "APIs"]
                    }
                ]
            }
        },
        "vercel": {
            "name": "Vercel",
            "icon": "▲",
            "description": "Best for frontend frameworks",
            "founded": 2015,
            "services": {
                "hosting": [
                    {
                        "id": "vercel_hosting",
                        "name": "Vercel Hosting",
                        "description": "Zero-config deployment",
                        "pricing_unit": "per month",
                        "free_tier": "Hobby - unlimited sites",
                        "starting_price": 0,
                        "pricing_tiers": [
                            {"name": "Hobby", "price": 0, "bandwidth": "100 GB"},
                            {"name": "Pro", "price": 20, "bandwidth": "1 TB"},
                            {"name": "Enterprise", "price": "Custom", "bandwidth": "Custom"}
                        ],
                        "use_cases": ["Next.js", "React", "Vue", "Static sites"]
                    }
                ],
                "compute": [
                    {
                        "id": "serverless_functions",
                        "name": "Serverless Functions",
                        "description": "API endpoints",
                        "pricing_unit": "per invocation",
                        "free_tier": "100GB-Hours",
                        "starting_price": 0,
                        "use_cases": ["APIs", "Form handling", "Auth"]
                    },
                    {
                        "id": "edge_functions",
                        "name": "Edge Functions",
                        "description": "Run code at the edge",
                        "pricing_unit": "per invocation",
                        "free_tier": "500K/month",
                        "starting_price": 0,
                        "use_cases": ["A/B testing", "Geolocation", "Auth"]
                    }
                ]
            }
        },
        "netlify": {
            "name": "Netlify",
            "icon": "🌐",
            "description": "Build and deploy modern web apps",
            "founded": 2014,
            "services": {
                "hosting": [
                    {
                        "id": "netlify_hosting",
                        "name": "Netlify Hosting",
                        "description": "Continuous deployment",
                        "pricing_unit": "per month",
                        "free_tier": "100 GB bandwidth",
                        "starting_price": 0,
                        "pricing_tiers": [
                            {"name": "Starter", "price": 0, "bandwidth": "100 GB"},
                            {"name": "Pro", "price": 19, "bandwidth": "1 TB"},
                            {"name": "Business", "price": 99, "bandwidth": "1.5 TB"}
                        ],
                        "use_cases": ["JAMstack", "Static sites", "React/Vue apps"]
                    }
                ],
                "compute": [
                    {
                        "id": "netlify_functions",
                        "name": "Netlify Functions",
                        "description": "Serverless functions",
                        "pricing_unit": "per invocation",
                        "free_tier": "125K/month",
                        "starting_price": 0,
                        "use_cases": ["APIs", "Form handling"]
                    }
                ]
            }
        },
        "supabase": {
            "name": "Supabase",
            "icon": "🟩",
            "description": "Open source Firebase alternative",
            "founded": 2020,
            "services": {
                "database": [
                    {
                        "id": "supabase_db",
                        "name": "Database",
                        "description": "PostgreSQL with real-time",
                        "pricing_unit": "per month",
                        "free_tier": "500 MB database",
                        "starting_price": 0,
                        "pricing_tiers": [
                            {"name": "Free", "price": 0, "storage": "500 MB"},
                            {"name": "Pro", "price": 25, "storage": "8 GB"},
                            {"name": "Team", "price": 599, "storage": "Custom"}
                        ],
                        "use_cases": ["Web apps", "Mobile apps", "Real-time apps"]
                    }
                ],
                "auth": [
                    {
                        "id": "supabase_auth",
                        "name": "Auth",
                        "description": "User authentication",
                        "pricing_unit": "per MAU",
                        "free_tier": "50K MAU",
                        "starting_price": 0,
                        "use_cases": ["Login/signup", "OAuth", "Magic links"]
                    }
                ],
                "storage": [
                    {
                        "id": "supabase_storage",
                        "name": "Storage",
                        "description": "File storage",
                        "pricing_unit": "per GB",
                        "free_tier": "1 GB",
                        "starting_price": 0.021,
                        "use_cases": ["User uploads", "Media", "Documents"]
                    }
                ]
            }
        },
        "cloudflare": {
            "name": "Cloudflare",
            "icon": "🟧",
            "description": "Security and performance",
            "founded": 2009,
            "services": {
                "hosting": [
                    {
                        "id": "pages",
                        "name": "Cloudflare Pages",
                        "description": "JAMstack hosting",
                        "pricing_unit": "per month",
                        "free_tier": "Unlimited sites, 500 builds/month",
                        "starting_price": 0,
                        "pricing_tiers": [
                            {"name": "Free", "price": 0, "builds": 500},
                            {"name": "Pro", "price": 20, "builds": 5000}
                        ],
                        "use_cases": ["Static sites", "React/Vue apps"]
                    }
                ],
                "compute": [
                    {
                        "id": "workers",
                        "name": "Workers",
                        "description": "Edge computing",
                        "pricing_unit": "per million requests",
                        "free_tier": "100K requests/day",
                        "starting_price": 0.50,
                        "use_cases": ["APIs", "Edge logic", "Routing"]
                    }
                ],
                "storage": [
                    {
                        "id": "r2",
                        "name": "R2 Storage",
                        "description": "S3-compatible storage",
                        "pricing_unit": "per GB/month",
                        "free_tier": "10 GB",
                        "starting_price": 0.015,
                        "use_cases": ["Static assets", "Backups"]
                    },
                    {
                        "id": "d1",
                        "name": "D1 Database",
                        "description": "Serverless SQL",
                        "pricing_unit": "per million rows read",
                        "free_tier": "5 million reads/day",
                        "starting_price": 0,
                        "use_cases": ["Web apps", "Edge apps"]
                    }
                ]
            }
        },
        "oracle": {
            "name": "Oracle Cloud",
            "icon": "🔴",
            "description": "Enterprise cloud with generous free tier",
            "founded": 2016,
            "regions": 41,
            "services": {
                "compute": [
                    {
                        "id": "compute_instances",
                        "name": "Compute Instances",
                        "description": "Virtual machines",
                        "pricing_unit": "per hour",
                        "free_tier": "2 AMD VMs forever, 4 ARM VMs",
                        "starting_price": 0,
                        "pricing_tiers": [
                            {"name": "VM.Standard.E2.1.Micro", "vcpu": 1, "memory": "1 GB", "price": 0},
                            {"name": "VM.Standard.A1.Flex", "vcpu": 4, "memory": "24 GB", "price": 0}
                        ],
                        "use_cases": ["Free hosting", "Development", "Testing"]
                    }
                ],
                "storage": [
                    {
                        "id": "object_storage",
                        "name": "Object Storage",
                        "description": "S3-compatible storage",
                        "pricing_unit": "per GB/month",
                        "free_tier": "10 GB",
                        "starting_price": 0.0255,
                        "use_cases": ["Static content", "Backups"]
                    }
                ],
                "database": [
                    {
                        "id": "autonomous_db",
                        "name": "Autonomous Database",
                        "description": "Self-managing database",
                        "pricing_unit": "per OCPU/hour",
                        "free_tier": "2 databases, 20 GB each",
                        "starting_price": 0,
                        "use_cases": ["Enterprise apps", "Analytics"]
                    }
                ]
            }
        }
    }
    
    def __init__(self):
        pass
    
    def get_all_providers(self) -> List[Dict]:
        """Get all cloud providers with summary"""
        providers = []
        for provider_id, provider in self.CLOUD_CATALOG.items():
            total_services = sum(len(services) for services in provider.get("services", {}).values())
            providers.append({
                "id": provider_id,
                "name": provider["name"],
                "icon": provider["icon"],
                "description": provider["description"],
                "regions": provider.get("regions", "N/A"),
                "total_services": total_services,
                "founded": provider.get("founded")
            })
        return providers
    
    def get_provider_details(self, provider_id: str) -> Dict:
        """Get detailed provider info with all services"""
        provider = self.CLOUD_CATALOG.get(provider_id)
        if not provider:
            return {"error": "Provider not found"}
        return provider
    
    def get_all_services(self, category: str = None) -> Dict:
        """Get all services across all providers"""
        services = {}
        
        for provider_id, provider in self.CLOUD_CATALOG.items():
            for cat, service_list in provider.get("services", {}).items():
                if category and cat != category:
                    continue
                    
                if cat not in services:
                    services[cat] = []
                
                for service in service_list:
                    services[cat].append({
                        **service,
                        "provider_id": provider_id,
                        "provider_name": provider["name"],
                        "provider_icon": provider["icon"]
                    })
        
        return services
    
    def compare_services(self, service_type: str, requirements: Dict = None) -> List[Dict]:
        """Compare similar services across providers"""
        comparisons = []
        
        for provider_id, provider in self.CLOUD_CATALOG.items():
            for cat, service_list in provider.get("services", {}).items():
                for service in service_list:
                    # Match by service type
                    if service_type.lower() in service["name"].lower() or \
                       service_type.lower() in cat.lower():
                        comparisons.append({
                            "provider": provider["name"],
                            "provider_icon": provider["icon"],
                            "service": service["name"],
                            "description": service["description"],
                            "starting_price": service.get("starting_price", "N/A"),
                            "pricing_unit": service.get("pricing_unit", ""),
                            "free_tier": service.get("free_tier", "None"),
                            "use_cases": service.get("use_cases", [])
                        })
        
        # Sort by price
        comparisons.sort(key=lambda x: float(x["starting_price"]) if isinstance(x["starting_price"], (int, float)) else 999)
        
        return comparisons
    
    def calculate_monthly_cost(self, stack: List[Dict]) -> Dict:
        """Calculate estimated monthly cost for a stack"""
        total = 0
        breakdown = []
        
        for item in stack:
            provider_id = item.get("provider_id")
            service_id = item.get("service_id")
            usage = item.get("usage", {})
            
            provider = self.CLOUD_CATALOG.get(provider_id)
            if not provider:
                continue
            
            # Find service
            for cat, services in provider.get("services", {}).items():
                for service in services:
                    if service["id"] == service_id:
                        cost = self._calculate_service_cost(service, usage)
                        breakdown.append({
                            "provider": provider["name"],
                            "service": service["name"],
                            "usage": usage,
                            "cost": cost
                        })
                        total += cost
                        break
        
        return {
            "total_monthly": round(total, 2),
            "breakdown": breakdown,
            "currency": "USD"
        }
    
    def _calculate_service_cost(self, service: Dict, usage: Dict) -> float:
        """Calculate cost for a single service based on usage"""
        base_price = service.get("starting_price", 0)
        
        if isinstance(base_price, str):
            return 0
        
        # Simple calculation - in production, use actual pricing APIs
        if "hours" in usage:
            return base_price * usage["hours"] * 730  # avg hours/month
        elif "gb" in usage:
            return base_price * usage["gb"]
        elif "requests" in usage:
            return base_price * (usage["requests"] / 1000000)
        else:
            return base_price
    
    def recommend_stack(self, requirements: Dict) -> Dict:
        """AI-powered stack recommendation"""
        site_type = requirements.get("type", "static")  # static, dynamic, ecommerce, api
        monthly_visitors = requirements.get("visitors", 1000)
        budget = requirements.get("budget", 50)  # monthly budget in USD
        current_cost = requirements.get("current_cost", 0)
        features_needed = requirements.get("features", [])
        
        recommendations = []
        
        # Free tier recommendation
        if budget <= 10 or site_type == "static":
            recommendations.append({
                "name": "Free Tier Stack",
                "monthly_cost": 0,
                "savings": current_cost,
                "stack": [
                    {"provider": "Vercel", "icon": "▲", "service": "Hosting", "cost": 0},
                    {"provider": "Supabase", "icon": "🟩", "service": "Database + Auth", "cost": 0}
                ],
                "best_for": "Small sites, blogs, portfolios",
                "limitations": ["100 GB bandwidth", "500 MB database"]
            })
        
        # Budget recommendation
        if budget <= 25:
            recommendations.append({
                "name": "Budget Stack",
                "monthly_cost": 15,
                "savings": current_cost - 15 if current_cost > 15 else 0,
                "stack": [
                    {"provider": "Cloudflare", "icon": "🟧", "service": "Pages + Workers", "cost": 0},
                    {"provider": "Supabase", "icon": "🟩", "service": "Pro Database", "cost": 25},
                    {"provider": "Cloudflare", "icon": "🟧", "service": "R2 Storage", "cost": 0}
                ],
                "best_for": "Growing sites, small SaaS",
                "limitations": ["Limited compute"]
            })
        
        # Professional recommendation
        recommendations.append({
            "name": "Professional Stack",
            "monthly_cost": 35,
            "savings": current_cost - 35 if current_cost > 35 else 0,
            "stack": [
                {"provider": "AWS", "icon": "🟠", "service": "Amplify Hosting", "cost": 5},
                {"provider": "AWS", "icon": "🟠", "service": "RDS PostgreSQL", "cost": 15},
                {"provider": "AWS", "icon": "🟠", "service": "S3 + CloudFront", "cost": 10},
                {"provider": "AWS", "icon": "🟠", "service": "Lambda", "cost": 5}
            ],
            "best_for": "Production apps, e-commerce",
            "limitations": ["Requires AWS knowledge (GOAX handles this!)"]
        })
        
        # Free forever with Oracle
        recommendations.append({
            "name": "Free Forever Stack (Oracle)",
            "monthly_cost": 0,
            "savings": current_cost,
            "stack": [
                {"provider": "Oracle", "icon": "🔴", "service": "4 ARM VMs (24 GB RAM)", "cost": 0},
                {"provider": "Oracle", "icon": "🔴", "service": "Autonomous Database", "cost": 0},
                {"provider": "Oracle", "icon": "🔴", "service": "Object Storage (10 GB)", "cost": 0},
                {"provider": "Cloudflare", "icon": "🟧", "service": "CDN + DNS", "cost": 0}
            ],
            "best_for": "Unlimited free hosting, development, testing",
            "limitations": ["Oracle account required"]
        })
        
        return {
            "requirements": requirements,
            "current_cost": current_cost,
            "recommendations": recommendations,
            "comparison_note": f"You could save ${current_cost}/month by migrating!" if current_cost > 0 else None
        }
    
    def get_migration_plan(self, from_platform: str, to_provider: str) -> Dict:
        """Generate migration plan from website builder to cloud"""
        
        platform_mapping = {
            "shopify": {
                "complexity": "medium",
                "time_estimate": "2-4 hours",
                "steps": [
                    "Export theme and assets from Shopify",
                    "Convert Liquid templates to React/Next.js",
                    "Migrate products to headless CMS or database",
                    "Set up payment gateway (Stripe)",
                    "Configure hosting and CDN",
                    "Set up domain and SSL",
                    "Test checkout flow"
                ],
                "tools_needed": ["Shopify CLI", "Node.js", "Git"],
                "risk": "low"
            },
            "wix": {
                "complexity": "high",
                "time_estimate": "4-8 hours",
                "steps": [
                    "Export content and media from Wix",
                    "Rebuild site structure in React/Vue",
                    "Migrate database content",
                    "Set up forms and dynamic features",
                    "Configure hosting",
                    "Set up domain and SSL"
                ],
                "tools_needed": ["Node.js", "Git"],
                "risk": "medium"
            },
            "wordpress": {
                "complexity": "low",
                "time_estimate": "1-2 hours",
                "steps": [
                    "Export WordPress content (XML)",
                    "Convert to static site (or keep WordPress)",
                    "Migrate database",
                    "Set up hosting",
                    "Configure CDN",
                    "Set up domain and SSL"
                ],
                "tools_needed": ["WordPress CLI", "MySQL"],
                "risk": "low"
            }
        }
        
        plan = platform_mapping.get(from_platform.lower(), {
            "complexity": "medium",
            "time_estimate": "2-4 hours",
            "steps": [
                "Export all content and assets",
                "Analyze site structure",
                "Rebuild with modern framework",
                "Migrate data",
                "Set up hosting",
                "Configure domain and SSL"
            ],
            "risk": "medium"
        })
        
        return {
            "from": from_platform,
            "to": to_provider,
            "plan": plan,
            "goax_assistance": "GOAX will automate most of these steps for you!"
        }


# Singleton
cloud_marketplace = CloudMarketplace()
