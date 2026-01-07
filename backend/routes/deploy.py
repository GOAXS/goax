from middleware.decorators import require_user
from fastapi import APIRouter

router = APIRouter()

@require_user
@router.get("/api/deploy/providers")
async def get_providers():
    """Get available cloud providers"""
    return {
        "providers": [
            {
                "id": "vercel",
                "name": "Vercel",
                "description": "Frontend hosting with global CDN",
                "features": ["Automatic SSL", "Global CDN", "Preview URLs"],
                "cost": "Free tier available"
            },
            {
                "id": "railway",
                "name": "Railway",
                "description": "Full-stack deployment with database",
                "features": ["PostgreSQL included", "Auto-scaling", "Zero config"],
                "cost": "$5/month"
            }
        ]
    }
