"""Assessment SQLAlchemy models: DiagnosticResult, Quiz, and QuizAttempt."""
from datetime import datetime, timezone
from database.db import db


def _utcnow():
    return datetime.now(timezone.utc)


class DiagnosticResult(db.Model):
    """Stores a student's diagnostic test outcome and topic-wise breakdown."""

    __tablename__ = "diagnostic_results"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(
        db.Integer, db.ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True
    )
    subject_id = db.Column(
        db.Integer, db.ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    score = db.Column(db.Float, nullable=False, default=0.0)
    correct_count = db.Column(db.Integer, nullable=False, default=0)
    wrong_count = db.Column(db.Integer, nullable=False, default=0)
    total_questions = db.Column(db.Integer, nullable=False, default=0)
    topic_breakdown = db.Column(db.JSON, nullable=True)
    weak_topics = db.Column(db.JSON, nullable=True)
    strong_topics = db.Column(db.JSON, nullable=True)
    answers = db.Column(db.JSON, nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)

    student = db.relationship("Student", back_populates="diagnostic_results")
    subject = db.relationship("Subject", back_populates="diagnostic_results")

    def to_dict(self) -> dict:
        """Serialize diagnostic result."""
        return {
            "id": self.id,
            "student_id": self.student_id,
            "subject_id": self.subject_id,
            "score": self.score,
            "correct": self.correct_count,
            "wrong": self.wrong_count,
            "total": self.total_questions,
            "topic_breakdown": self.topic_breakdown or {},
            "weak_topics": self.weak_topics or [],
            "strong_topics": self.strong_topics or [],
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Quiz(db.Model):
    """Topic or subject quiz definition."""

    __tablename__ = "quizzes"

    id = db.Column(db.Integer, primary_key=True)
    subject_id = db.Column(
        db.Integer, db.ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    topic_id = db.Column(
        db.Integer, db.ForeignKey("topics.id", ondelete="SET NULL"), nullable=True, index=True
    )
    title = db.Column(db.String(200), nullable=False)
    difficulty = db.Column(db.String(32), nullable=False, default="medium")
    question_ids = db.Column(db.JSON, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)

    attempts = db.relationship(
        "QuizAttempt",
        back_populates="quiz",
        cascade="save-update, merge",
    )

    def to_dict(self) -> dict:
        """Serialize quiz metadata."""
        return {
            "id": self.id,
            "subject_id": self.subject_id,
            "topic_id": self.topic_id,
            "title": self.title,
            "difficulty": self.difficulty,
            "question_ids": self.question_ids or [],
        }


class QuizAttempt(db.Model):
    """Records a student's submission and score for a quiz."""

    __tablename__ = "quiz_attempts"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(
        db.Integer, db.ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True
    )
    quiz_id = db.Column(
        db.Integer, db.ForeignKey("quizzes.id", ondelete="SET NULL"), nullable=True, index=True
    )
    subject_id = db.Column(
        db.Integer, db.ForeignKey("subjects.id", ondelete="CASCADE"), nullable=False, index=True
    )
    topic_id = db.Column(
        db.Integer, db.ForeignKey("topics.id", ondelete="SET NULL"), nullable=True, index=True
    )
    score = db.Column(db.Float, nullable=False, default=0.0)
    correct_count = db.Column(db.Integer, nullable=False, default=0)
    total_questions = db.Column(db.Integer, nullable=False, default=0)
    answers = db.Column(db.JSON, nullable=True)
    results = db.Column(db.JSON, nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=_utcnow)

    student = db.relationship("Student", back_populates="quiz_attempts")
    quiz = db.relationship("Quiz", back_populates="attempts")

    def to_dict(self) -> dict:
        """Serialize quiz attempt."""
        return {
            "id": self.id,
            "student_id": self.student_id,
            "quiz_id": self.quiz_id,
            "subject_id": self.subject_id,
            "topic_id": self.topic_id,
            "score": self.score,
            "correct": self.correct_count,
            "total": self.total_questions,
            "results": self.results or [],
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
