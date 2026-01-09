from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from services.architecture_scanner import scanner
from services.architecture_analyzer import analyzer
import asyncio
import json
import jwt
import os

router = APIRouter()

SECRET_KEY = os.getenv("JWT_SECRET", "your-secret-key-change-in-production")

def verify_token(token: str) -> dict:
    """Verify JWT token"""
    if not token:
        return None
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return {"user_id": payload.get("user_id"), "email": payload.get("email")}
    except:
        return None

@router.websocket("/ws/architecture")
async def architecture_websocket(websocket: WebSocket, token: str = Query(None)):
    """WebSocket endpoint for real-time architecture updates"""
    
    # Verify token (optional - allow connection but log)
    user = verify_token(token)
    if not user:
        print("WebSocket: No valid token, allowing anonymous connection")
    
    await websocket.accept()
    
    try:
        while True:
            # Scan architecture
            architecture = scanner.scan_all()
            
            # Analyze architecture
            analysis = analyzer.analyze(architecture)
            
            # Send to client
            await websocket.send_json({
                "type": "architecture_update",
                "data": architecture,
                "analysis": analysis,
                "timestamp": asyncio.get_event_loop().time()
            })
            
            # Wait 3 seconds before next update
            await asyncio.sleep(3)
            
    except WebSocketDisconnect:
        print("Client disconnected from architecture WebSocket")
    except Exception as e:
        print(f"WebSocket error: {e}")
        await websocket.close()
