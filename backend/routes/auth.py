"""Authentication routes: register, login, logout, and profile."""
import re
from flask import Blueprint, g, jsonify, request

from database import db
from models import Student
from utils.security import (
    create_access_token,
    hash_password,
    jwt_required,
    verify_password,
)

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
_ALLOWED_ROLES = {"student", "instructor", "educator"}


@auth_bp.post("/register")
def register():
    """Register a new student account and return user + JWT token."""
    data = request.get_json(silent=True) or {}

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    role = (data.get("role") or "student").strip().lower()

    if not name:
        return jsonify({"error": "Validation error", "message": "Name is required."}), 400
    if not email or not _EMAIL_RE.fullmatch(email):
        return jsonify(
            {"error": "Validation error", "message": "A valid email is required."}
        ), 400
    if len(password) < 8:
        return jsonify(
            {
                "error": "Validation error",
                "message": "Password must be at least 8 characters long.",
            }
        ), 400
    if role not in _ALLOWED_ROLES:
        role = "student"

    existing = Student.query.filter_by(email=email).first()
    if existing is not None:
        return jsonify(
            {
                "error": "Conflict",
                "message": "An account with this email already exists.",
            }
        ), 409

    student = Student(
        name=name,
        email=email,
        password_hash=hash_password(password),
        role=role,
    )
    db.session.add(student)
    db.session.commit()

    token = create_access_token(student)
    return jsonify({"user": student.to_dict(), "token": token}), 201


@auth_bp.post("/login")
def login():
    """Authenticate an existing student and return user + JWT token."""
    data = request.get_json(silent=True) or {}

    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify(
            {
                "error": "Validation error",
                "message": "Email and password are required.",
            }
        ), 400

    student = Student.query.filter_by(email=email).first()
    if student is None or not verify_password(password, student.password_hash):
        return jsonify(
            {
                "error": "Unauthorized",
                "message": "Invalid email or password.",
            }
        ), 401

    token = create_access_token(student)
    return jsonify({"user": student.to_dict(), "token": token}), 200


@auth_bp.post("/logout")
def logout():
    """Stateless JWT logout confirmation for frontend client."""
    return jsonify({"message": "Logged out successfully."}), 200


@auth_bp.get("/profile")
@jwt_required
def get_profile():
    """Return the authenticated student's profile."""
    return jsonify({"user": g.current_student.to_dict()}), 200


@auth_bp.put("/profile")
@jwt_required
def update_profile():
    """Update the authenticated student's profile fields."""
    data = request.get_json(silent=True) or {}
    name = (data.get("name") or "").strip()

    if not name:
        return jsonify({"error": "Validation error", "message": "Name is required."}), 400

    g.current_student.name = name
    db.session.commit()
    return jsonify({"user": g.current_student.to_dict()}), 200
