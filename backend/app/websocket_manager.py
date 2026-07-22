from collections import defaultdict
from typing import Any

from fastapi import WebSocket


class ConnectionManager:
    def __init__(self) -> None:
        self.active_connections: dict[int, list[WebSocket]] = defaultdict(list)

    async def connect(self, board_id: int, websocket: WebSocket) -> None:
        await websocket.accept()
        self.active_connections[board_id].append(websocket)

    def disconnect(self, board_id: int, websocket: WebSocket) -> None:
        self.active_connections[board_id] = [
            conn for conn in self.active_connections.get(board_id, []) if conn is not websocket
        ]

    async def broadcast(self, board_id: int, payload: Any) -> None:
        for websocket in list(self.active_connections.get(board_id, [])):
            try:
                await websocket.send_json(payload)
            except Exception:
                self.disconnect(board_id, websocket)


manager = ConnectionManager()
