"""StudentProgress and LearningPlan SQLAlchemy models."""
from datetime import datetime, timezone
from database.db import db


def _utcnow():
    return datetime.now(timezone.utc)


class StudentProgress(db.Model):
    """Tracks a student's mastery score and completion status per topic."""

    __tablename__ = "student_progress"
    __table_args__ = (
        db.UniqueConstraint("student_id", "topic_id", name="uq_student_topic_progress"),
    )

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(
        db.Integer, db.ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True
    )
    subject_id = db.Column(
        db.Integer, db.ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    topic_id = db.Column(
        db.Integer, db.ForeignKey("topics.id", ondelete="CASCADE"), nullable=False, index=True
    )
    mastery_score = db.Column(db.Float, nullable=False, default=0.0)
    status = db.Column(db.String(32), nullable=False, default="available")
    attempts_count = db.Column(db.Integer, nullable=False, default=0)
    last_assessed_at = db.Column(db.DateTime(timezone=True), nullable=True)
    completed_at = db.Column(db.DateTime(timezone=True), nullable=True)
    updated_at = db.Column(
        db.DateTime(timezone=True), nullable=False, default=_utcnow, onupdate=_utcnow
    )

    student = db.relationship("Student", back_populates="progress_records")
    topic = db.relationship("Topic", back_populates="progress_records")

    def to_dict(self) -> dict:
        """Serialize topic progress record."""
        return {
            "id": self.id,
            "student_id": self.student_id,
            "subject_id": self.subject_id,
            "topic_id": self.topic_id,
            "mastery_score": self.mastery_score,
            "status": self.status,
            "attempts_count": self.attempts_count,
            "last_assessed_at": (
                self.last_assessed_at.isoformat() if self.last_assessed_at else None
            ),
            "completed_at": self.completed_at.isoformat() if self.completed_at else None,
        }


class LearningPlan(db.Model):
    """Personalized learning plan for a student in a subject."""

    __tablename__ = "learning_plans"
    __table_args__ = (
        db.UniqueConstraint("student_id", "subject_id", name="uq_student_subject_plan"),
    )

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(
        db.Integer, db.ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True
    )
    subject_id = db.Column(
        db.Integer, db.ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    plan_items = db.Column(db.JSON, nullable=False, default=list)
    generated_from_diagnostic_id = db.Column(
        db.Integer, db.ForeignKey("diagnostic_results.id", ondelete="SET NULL"), nullable=True
    )
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)
    updated_at = db.Column(
        db.DateTime(timezone=True), nullable=False, default=_utcnow, onupdate=_utcnow
    )

    student = db.relationship("Student", back_populates="learning_plans")
    subject = db.relationship("Subject", back_populates="learning_plans")

    def to_dict(self) -> dict:
        """Serialize learning plan."""
        return {
            "id": self.id,
            "student_id": self.student_id,
            "subject_id": self.subject_id,
            "plan_items": self.plan_items or [],
            "generated_from_diagnostic_id": self.generated_from_diagnostic_id,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }
