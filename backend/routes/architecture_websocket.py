from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from services.architecture_scanner import scanner
from services.architecture_analyzer import analyzer
import asyncio
import json

router = APIRouter()

@router.websocket("/ws/architecture")
async def architecture_websocket(websocket: WebSocket):
    """WebSocket endpoint for real-time architecture updates"""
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
