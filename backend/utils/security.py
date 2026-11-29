"""Security utilities: password hashing and JWT authentication."""
from datetime import datetime, timedelta, timezone
from functools import wraps
from flask import current_app, g, jsonify, request
import jwt
from werkzeug.security import check_password_hash, generate_password_hash

from models import Student


def hash_password(password: str) -> str:
    """Hash a plaintext password using Werkzeug's salted hashing."""
    return generate_password_hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    """Verify a plaintext password against a stored password hash."""
    return check_password_hash(password_hash, password)


def create_access_token(student: Student) -> str:
    """Generate a signed JWT access token for the given student."""
    now = datetime.now(timezone.utc)
    expires_hours = current_app.config.get("JWT_ACCESS_TOKEN_EXPIRES_HOURS", 24)
    payload = {
        "sub": str(student.id),
        "email": student.email,
        "role": student.role,
        "iat": now,
        "exp": now + timedelta(hours=expires_hours),
    }
    return jwt.encode(
        payload,
        current_app.config["JWT_SECRET_KEY"],
        algorithm="HS256",
    )


def decode_access_token(token: str) -> dict:
    """Decode and validate a JWT access token."""
    return jwt.decode(
        token,
        current_app.config["JWT_SECRET_KEY"],
        algorithms=["HS256"],
    )


def jwt_required(fn):
    """Protect a route so only requests with a valid Bearer JWT can access it."""

    @wraps(fn)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return jsonify(
                {
                    "error": "Unauthorized",
                    "message": "Missing or invalid Authorization header.",
                }
            ), 401

        token = auth_header.split(" ", 1)[1].strip()
        if not token:
            return jsonify(
                {"error": "Unauthorized", "message": "Authentication token is missing."}
            ), 401

        try:
            payload = decode_access_token(token)
            student_id = int(payload["sub"])
        except jwt.ExpiredSignatureError:
            return jsonify(
                {"error": "Unauthorized", "message": "Token has expired."}
            ), 401
        except (jwt.InvalidTokenError, KeyError, ValueError):
            return jsonify(
                {"error": "Unauthorized", "message": "Invalid authentication token."}
            ), 401

        from database import db

        student = db.session.get(Student, student_id)
        if student is None:
            return jsonify(
                {"error": "Unauthorized", "message": "User account not found."}
            ), 401

        g.current_student = student
        return fn(*args, **kwargs)

    return wrapper
