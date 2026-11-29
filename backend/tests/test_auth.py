"""Automated tests for student registration, login, password hashing, and JWT auth."""
from app import create_app
from config import TestingConfig
from database import db
from models import Student


def _make_client():
    app = create_app(TestingConfig)
    with app.app_context():
        db.create_all()
    return app, app.test_client()


def test_register_success_and_password_hashed():
    """POST /api/auth/register creates a student, hashes password, and returns JWT."""
    app, client = _make_client()

    res = client.post(
        "/api/auth/register",
        json={
            "name": "Hema Shree",
            "email": "Hema@Example.com",
            "password": "password123",
            "role": "student",
        },
    )
    assert res.status_code == 201
    data = res.get_json()
    assert "token" in data
    assert data["user"]["email"] == "hema@example.com"
    assert data["user"]["name"] == "Hema Shree"
    assert "password_hash" not in data["user"]

    with app.app_context():
        student = Student.query.filter_by(email="hema@example.com").first()
        assert student is not None
        assert student.password_hash != "password123"


def test_register_validation_and_duplicate_email():
    """POST /api/auth/register validates inputs and rejects duplicate emails."""
    _, client = _make_client()

    bad = client.post(
        "/api/auth/register",
        json={"name": "", "email": "not-an-email", "password": "short"},
    )
    assert bad.status_code == 400

    payload = {
        "name": "Alice",
        "email": "alice@example.com",
        "password": "password123",
    }
    first = client.post("/api/auth/register", json=payload)
    assert first.status_code == 201

    dup = client.post("/api/auth/register", json=payload)
    assert dup.status_code == 409


def test_login_success_and_invalid_credentials():
    """POST /api/auth/login returns JWT on valid credentials and 401 otherwise."""
    _, client = _make_client()

    client.post(
        "/api/auth/register",
        json={
            "name": "Bob",
            "email": "bob@example.com",
            "password": "password123",
        },
    )

    ok = client.post(
        "/api/auth/login",
        json={"email": "bob@example.com", "password": "password123"},
    )
    assert ok.status_code == 200
    assert "token" in ok.get_json()
    assert ok.get_json()["user"]["email"] == "bob@example.com"

    wrong_pw = client.post(
        "/api/auth/login",
        json={"email": "bob@example.com", "password": "wrongpassword"},
    )
    assert wrong_pw.status_code == 401

    unknown = client.post(
        "/api/auth/login",
        json={"email": "nobody@example.com", "password": "password123"},
    )
    assert unknown.status_code == 401


def test_protected_profile_routes_and_logout():
    """GET/PUT /api/auth/profile require a valid Bearer JWT; logout returns 200."""
    _, client = _make_client()

    # Unauthenticated request -> 401
    unauth = client.get("/api/auth/profile")
    assert unauth.status_code == 401

    # Invalid token -> 401
    invalid = client.get(
        "/api/auth/profile",
        headers={"Authorization": "Bearer invalid.jwt.token"},
    )
    assert invalid.status_code == 401

    # Register & use valid token
    reg = client.post(
        "/api/auth/register",
        json={
            "name": "Carol",
            "email": "carol@example.com",
            "password": "password123",
        },
    )
    token = reg.get_json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    prof = client.get("/api/auth/profile", headers=headers)
    assert prof.status_code == 200
    assert prof.get_json()["user"]["email"] == "carol@example.com"

    updated = client.put(
        "/api/auth/profile",
        headers=headers,
        json={"name": "Carol Updated"},
    )
    assert updated.status_code == 200
    assert updated.get_json()["user"]["name"] == "Carol Updated"

    logout = client.post("/api/auth/logout")
    assert logout.status_code == 200
