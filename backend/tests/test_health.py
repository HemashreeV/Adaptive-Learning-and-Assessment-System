"""Automated tests for the backend API."""
from app import create_app


def test_health_endpoint():
    """Verify GET /api/health returns 200 OK with expected JSON fields."""
    app = create_app()
    client = app.test_client()

    response = client.get("/api/health")
    assert response.status_code == 200

    data = response.get_json()
    assert data["status"] == "ok"
    assert data["service"] == "adaptive-learning-backend"
    assert "timestamp" in data
