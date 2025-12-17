from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_read_main():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to Tredence Real-Time API"}

def test_create_room():
    response = client.post("/api/rooms")
    assert response.status_code == 200
    assert "roomId" in response.json()

def test_autocomplete():
    payload = {
        "code": "def test():",
        "cursorPosition": 11,
        "language": "python"
    }
    response = client.post("/api/autocomplete", json=payload)
    assert response.status_code == 200
    assert "suggestion" in response.json()
