"""
Cloud Marketplace API Routes - Now with Dynamic Pricing
"""

from fastapi import APIRouter, Request, HTTPException
import sys
sys.path.append('/home/appdev/claudebuild/backend')

from middleware.auth import get_current_user
from services.dynamic_pricing import dynamic_pricing_service
from services.cloud_marketplace import cloud_marketplace  # Keep for recommendations

router = APIRouter()

@router.get("/api/marketplace/providers")
async def get_providers():
    """Get all cloud providers with dynamic data"""
    return {"providers": dynamic_pricing_service.get_all_providers()}

@router.get("/api/marketplace/providers/{provider_id}")
async def get_provider_details(provider_id: str):
    """Get detailed provider info with services and pricing"""
    return dynamic_pricing_service.get_provider_details(provider_id)

@router.get("/api/marketplace/services")
async def get_all_services(category: str = None):
    """Get all services, optionally filtered by category"""
    return {"services": dynamic_pricing_service.get_services_by_category(category)}

@router.get("/api/marketplace/compare")
async def compare_services(service_type: str):
    """Compare similar services across providers"""
    return {"comparisons": dynamic_pricing_service.compare_services(service_type)}

@router.post("/api/marketplace/calculate-cost")
async def calculate_cost(request: Request):
    """Calculate monthly cost for a stack"""
    data = await request.json()
    return cloud_marketplace.calculate_monthly_cost(data.get("stack", []))

@router.post("/api/marketplace/recommend")
async def recommend_stack(request: Request):
    """Get AI-recommended stack based on requirements"""
    data = await request.json()
    return cloud_marketplace.recommend_stack(data)

@router.get("/api/marketplace/migration-plan")
async def get_migration_plan(from_platform: str, to_provider: str):
    """Get migration plan from website builder to cloud"""
    return cloud_marketplace.get_migration_plan(from_platform, to_provider)

# Admin endpoints
@router.post("/api/marketplace/admin/providers")
async def add_provider(request: Request):
    """Add a new provider (admin only)"""
    user = await get_current_user(request)
    # TODO: Check admin role
    data = await request.json()
    return dynamic_pricing_service.add_provider(data)

@router.put("/api/marketplace/admin/providers/{provider_id}")
async def update_provider(provider_id: str, request: Request):
    """Update a provider (admin only)"""
    user = await get_current_user(request)
    data = await request.json()
    return dynamic_pricing_service.update_provider(provider_id, data)

@router.post("/api/marketplace/admin/services")
async def add_service(request: Request):
    """Add a new service (admin only)"""
    user = await get_current_user(request)
    data = await request.json()
    return dynamic_pricing_service.add_service(data)

@router.put("/api/marketplace/admin/pricing")
async def update_pricing(request: Request):
    """Update pricing for a service tier (admin only)"""
    user = await get_current_user(request)
    data = await request.json()
    return dynamic_pricing_service.update_pricing(
        data['service_id'], data['tier_name'], data['price']
    )

@router.post("/api/marketplace/admin/refresh-pricing")
async def refresh_pricing(request: Request):
    """Trigger pricing refresh from APIs (admin only)"""
    user = await get_current_user(request)
    data = await request.json()
    provider_id = data.get('provider_id')
    
    if provider_id:
        return dynamic_pricing_service.refresh_pricing_from_api(provider_id)
    return dynamic_pricing_service.refresh_all_pricing()

@router.get("/api/marketplace/price-history")
async def get_price_history(provider_id: str = None):
    """Get price change history"""
    return {"history": dynamic_pricing_service.get_price_history(provider_id)}

# User reviews
@router.post("/api/marketplace/reviews")
async def add_review(request: Request):
    """Add a review for a provider"""
    user = await get_current_user(request)
    data = await request.json()
    return dynamic_pricing_service.add_review(
        user['user_id'],
        data['provider_id'],
        data['rating'],
        data.get('review')
    )

# Cloud Sync endpoints
from services.cloud_sync import cloud_sync_service

@router.post("/api/marketplace/sync")
async def trigger_sync(request: Request):
    """Manually trigger sync for all providers"""
    user = await get_current_user(request)
    # TODO: Check admin role
    return cloud_sync_service.sync_all_providers()

@router.post("/api/marketplace/sync/{provider_id}")
async def trigger_provider_sync(provider_id: str, request: Request):
    """Manually trigger sync for a specific provider"""
    user = await get_current_user(request)
    return cloud_sync_service.sync_provider(provider_id)

@router.get("/api/marketplace/sync/status")
async def get_sync_status():
    """Get sync status for all providers"""
    return {"status": cloud_sync_service.get_sync_status()}

@router.get("/api/marketplace/sync/history")
async def get_sync_history(provider_id: str = None, limit: int = 50):
    """Get sync history"""
    return {"history": cloud_sync_service.get_sync_history(provider_id, limit)}

@router.post("/api/marketplace/admin/api-keys")
async def set_provider_api_key(request: Request):
    """Set API key for a provider (admin only)"""
    user = await get_current_user(request)
    data = await request.json()
    return cloud_sync_service.set_api_key(
        data['provider_id'],
        data['api_key'],
        data.get('api_secret')
    )
