"""Student and enrollment SQLAlchemy models."""
from datetime import datetime, timezone
from database.db import db


def _utcnow():
    return datetime.now(timezone.utc)


class Student(db.Model):
    """Registered student account."""

    __tablename__ = "students"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(32), nullable=False, default="student")
    streak_days = db.Column(db.Integer, nullable=False, default=0)
    total_xp = db.Column(db.Integer, nullable=False, default=0)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)
    updated_at = db.Column(
        db.DateTime(timezone=True), nullable=False, default=_utcnow, onupdate=_utcnow
    )

    enrollments = db.relationship(
        "StudentEnrollment", back_populates="student", cascade="all, delete-orphan"
    )
    diagnostic_results = db.relationship(
        "DiagnosticResult", back_populates="student", cascade="all, delete-orphan"
    )
    quiz_attempts = db.relationship(
        "QuizAttempt", back_populates="student", cascade="all, delete-orphan"
    )
    progress_records = db.relationship(
        "StudentProgress", back_populates="student", cascade="all, delete-orphan"
    )
    learning_plans = db.relationship(
        "LearningPlan", back_populates="student", cascade="all, delete-orphan"
    )

    def to_dict(self) -> dict:
        """Serialize student without exposing password_hash."""
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "streak_days": self.streak_days,
            "total_xp": self.total_xp,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class StudentEnrollment(db.Model):
    """Tracks which subjects a student is enrolled in."""

    __tablename__ = "student_enrollments"
    __table_args__ = (
        db.UniqueConstraint("student_id", "subject_id", name="uq_student_subject"),
    )

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(
        db.Integer, db.ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True
    )
    subject_id = db.Column(
        db.Integer, db.ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    enrolled_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)

    student = db.relationship("Student", back_populates="enrollments")
    subject = db.relationship("Subject", back_populates="enrollments")
