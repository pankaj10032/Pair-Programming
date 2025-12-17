# Real-Time Pair Programming App

A simplified real-time pair-programming web application built with Python (FastAPI) and React (TypeScript).

## Features
- **Real-Time Collaboration**: Share a code editor with others in the same room. Changes are synced instantly via WebSockets.
- **Room Management**: Create unique rooms to collaborate.
- **AI Autocomplete (Mocked)**: Get code suggestions after inactivity.

## Architecture
- **Backend**: FastAPI
    - WebSockets for real-time state sync.
    - `ConnectionManager` handles broadcasting messages to connected clients.
    - In-memory state storage (simplification for prototype).
- **Frontend**: React + TypeScript + Redux Toolkit
    - Monaco Editor for code editing.
    - Redux for state management.
    - Custom WebSocket hook for communication.

## How to Run

### Backend
1. Navigate to `backend/`.
2. Install dependencies: `pip install -r requirements.txt`
3. Run the server: `uvicorn app.main:app --reload`
4. Server runs at `http://127.0.0.1:8000`.

### Frontend
1. Navigate to `frontend/`.
2. Install dependencies: `npm install`
3. Run the development server: `npm run dev`
4. Access the app at `http://localhost:5173`.

## Limitations & Improvements
- **Syncing**: Currently uses simple broadcast (last write wins). For production, Operational Transformation (OT) or CRDTs would be robust.
- **Storage**: In-memory storage is volatile. A persistent database (Postgres/Redis) is recommended for production.
- **Security**: No authentication or room persistence.
- **AI**: Autocomplete is mocked. Real implementation would call an LLM API.
