from middleware.decorators import require_user
from fastapi import APIRouter
import sys
sys.path.append('/home/appdev/claudebuild/backend')
from services.video_generator import video_generator

router = APIRouter()

@require_user
@router.get("/api/videos/presets")
async def get_presets():
    """Get video format presets"""
    return {
        "presets": [
            {
                "id": "social_square",
                "name": "Social Media (Square)",
                "width": 1080,
                "height": 1080,
                "duration": 15,
                "fps": 30,
                "description": "Perfect for Instagram, Facebook"
            },
            {
                "id": "social_story",
                "name": "Social Media (Story)",
                "width": 1080,
                "height": 1920,
                "duration": 15,
                "fps": 30,
                "description": "Instagram/TikTok Stories"
            },
            {
                "id": "youtube",
                "name": "YouTube (HD)",
                "width": 1920,
                "height": 1080,
                "duration": 30,
                "fps": 30,
                "description": "Full HD video"
            },
            {
                "id": "website_hero",
                "name": "Website Hero",
                "width": 1920,
                "height": 1080,
                "duration": 10,
                "fps": 30,
                "description": "Landing page background"
            },
            {
                "id": "product_demo",
                "name": "Product Demo",
                "width": 1920,
                "height": 1080,
                "duration": 30,
                "fps": 30,
                "description": "Showcase product features"
            }
        ]
    }

@require_user
@router.post("/api/videos/generate")
async def generate_video(request: dict):
    """Generate Remotion video code"""
    prompt = request.get("prompt")
    preset_id = request.get("preset")
    
    # Get preset specs
    presets_response = await get_presets()
    preset = next((p for p in presets_response["presets"] if p["id"] == preset_id), None)
    
    if not preset:
        return {"status": "error", "message": "Invalid preset"}
    
    specs = {
        "width": preset["width"],
        "height": preset["height"],
        "duration": preset["duration"],
        "fps": preset["fps"]
    }
    
    result = await video_generator.generate_video(prompt, specs)
    return result

@require_user
@router.post("/api/videos/render")
async def render_video(request: dict):
    """Render generated video to MP4"""
    video_name = request.get("video_name")
    output_format = request.get("format", "mp4")
    
    result = await video_generator.render_video(video_name, output_format)
    return result
