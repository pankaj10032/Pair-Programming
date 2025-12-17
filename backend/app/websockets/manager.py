from typing import Dict, List, Any
from fastapi import WebSocket
import json

class ConnectionManager:
    def __init__(self):
        # active_connections: room_id -> List[WebSocket]
        self.active_connections: Dict[str, List[WebSocket]] = {}
        # room_state: room_id -> { "code": str, "authorTags": List[str] }
        self.room_state: Dict[str, Dict[str, Any]] = {}

    async def connect(self, websocket: WebSocket, room_id: str):
        await websocket.accept()
        if room_id not in self.active_connections:
            self.active_connections[room_id] = []
            self.room_state[room_id] = {"code": "", "authorTags": []}
        self.active_connections[room_id].append(websocket)
        
        # Send current state to the new user
        await websocket.send_text(json.dumps(self.room_state[room_id]))

    def disconnect(self, websocket: WebSocket, room_id: str):
        if room_id in self.active_connections:
            if websocket in self.active_connections[room_id]:
                self.active_connections[room_id].remove(websocket)
            if not self.active_connections[room_id]:
                # Optional: Clean up state?
                pass

    async def broadcast(self, message: Dict[str, Any], room_id: str, sender: WebSocket = None):
        # Update server state
        self.room_state[room_id] = message
        
        encoded_message = json.dumps(message)
        
        if room_id in self.active_connections:
            for connection in self.active_connections[room_id]:
                if connection != sender:
                    await connection.send_text(encoded_message)

manager = ConnectionManager()
