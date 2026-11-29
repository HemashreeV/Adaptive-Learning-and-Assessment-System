"""Subject and Topic SQLAlchemy models."""
from datetime import datetime, timezone
from database.db import db


def _utcnow():
    return datetime.now(timezone.utc)


class Subject(db.Model):
    """Academic subject (e.g., Mathematics, Physics, Computer Science)."""

    __tablename__ = "subjects"

    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(64), unique=True, nullable=False, index=True)
    name = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text, nullable=True)
    emoji = db.Column(db.String(16), nullable=False, default="📚")
    bg_color = db.Column(db.String(32), nullable=False, default="#EEF2FF")
    difficulty = db.Column(db.String(32), nullable=False, default="medium")
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)

    topics = db.relationship(
        "Topic",
        back_populates="subject",
        cascade="all, delete-orphan",
        order_by="Topic.order_index",
    )
    enrollments = db.relationship(
        "StudentEnrollment", back_populates="subject", cascade="all, delete-orphan"
    )
    questions = db.relationship(
        "Question", back_populates="subject", cascade="all, delete-orphan"
    )
    diagnostic_results = db.relationship(
        "DiagnosticResult", back_populates="subject", cascade="all, delete-orphan"
    )
    learning_plans = db.relationship(
        "LearningPlan", back_populates="subject", cascade="all, delete-orphan"
    )

    def to_dict(self, enrolled: bool = False) -> dict:
        """Serialize subject in the shape expected by the React frontend."""
        return {
            "id": self.slug,
            "numericId": self.id,
            "slug": self.slug,
            "name": self.name,
            "description": self.description or "",
            "emoji": self.emoji,
            "bgColor": self.bg_color,
            "difficulty": self.difficulty,
            "topicCount": len(self.topics),
            "enrolledCount": len(self.enrollments),
            "enrolled": enrolled,
        }


class Topic(db.Model):
    """Syllabus topic belonging to a subject."""

    __tablename__ = "topics"

    id = db.Column(db.Integer, primary_key=True)
    subject_id = db.Column(
        db.Integer, db.ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    module_name = db.Column(db.String(120), nullable=False, default="Core Module")
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    syllabus_content = db.Column(db.Text, nullable=True)
    duration = db.Column(db.String(32), nullable=False, default="30 min")
    order_index = db.Column(db.Integer, nullable=False, default=1)
    difficulty = db.Column(db.String(32), nullable=False, default="medium")
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)

    subject = db.relationship("Subject", back_populates="topics")
    questions = db.relationship(
        "Question", back_populates="topic", cascade="all, delete-orphan"
    )
    progress_records = db.relationship(
        "StudentProgress", back_populates="topic", cascade="all, delete-orphan"
    )

    def to_dict(self, status: str | None = None) -> dict:
        """Serialize topic for API responses."""
        data = {
            "id": self.id,
            "subject_id": self.subject_id,
            "module_name": self.module_name,
            "title": self.title,
            "description": self.description or "",
            "duration": self.duration,
            "order_index": self.order_index,
            "difficulty": self.difficulty,
        }
        if status is not None:
            data["status"] = status
        return data
