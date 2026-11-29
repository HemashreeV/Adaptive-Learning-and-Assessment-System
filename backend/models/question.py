"""Question SQLAlchemy model for diagnostics and quizzes."""
from datetime import datetime, timezone
from database.db import db


def _utcnow():
    return datetime.now(timezone.utc)


class Question(db.Model):
    """Multiple-choice question linked to a subject and topic."""

    __tablename__ = "questions"

    id = db.Column(db.Integer, primary_key=True)
    subject_id = db.Column(
        db.Integer, db.ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    topic_id = db.Column(
        db.Integer, db.ForeignKey("topics.id", ondelete="CASCADE"), nullable=False, index=True
    )
    question_text = db.Column(db.Text, nullable=False)
    options = db.Column(db.JSON, nullable=False)
    correct_index = db.Column(db.Integer, nullable=False)
    explanation = db.Column(db.Text, nullable=True)
    difficulty = db.Column(db.String(32), nullable=False, default="medium")
    is_diagnostic = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)

    subject = db.relationship("Subject", back_populates="questions")
    topic = db.relationship("Topic", back_populates="questions")

    def to_dict(self, include_answer: bool = False) -> dict:
        """Serialize question for diagnostic/quiz endpoints."""
        data = {
            "id": self.id,
            "subject_id": self.subject_id,
            "topic_id": self.topic_id,
            "text": self.question_text,
            "question": self.question_text,
            "options": self.options,
            "difficulty": self.difficulty,
            "is_diagnostic": self.is_diagnostic,
        }
        if include_answer:
            data["correctIndex"] = self.correct_index
            data["explanation"] = self.explanation
        return data
