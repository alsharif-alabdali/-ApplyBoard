from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.api.deps import get_current_user
from app.websocket_manager import manager

router = APIRouter(tags=["websocket"])


@router.websocket("/ws/board/{board_id}")
async def board_ws(websocket: WebSocket, board_id: int):
    await manager.connect(board_id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(board_id, websocket)
