"""Automated tests for SQLAlchemy models, database initialization, and DB health."""
from sqlalchemy import inspect

from app import create_app
from config import TestingConfig
from database import db, ensure_mysql_database
from models import (
    DiagnosticResult,
    LearningPlan,
    Question,
    Quiz,
    QuizAttempt,
    Student,
    StudentEnrollment,
    StudentProgress,
    Subject,
    Topic,
)


def _create_test_app():
    app = create_app(TestingConfig)
    with app.app_context():
        db.create_all()
    return app


def test_all_tables_created():
    """Verify all expected tables are registered and created."""
    app = _create_test_app()
    with app.app_context():
        inspector = inspect(db.engine)
        tables = set(inspector.get_table_names())

    expected = {
        "students",
        "student_enrollments",
        "subjects",
        "topics",
        "questions",
        "diagnostic_results",
        "quizzes",
        "quiz_attempts",
        "student_progress",
        "learning_plans",
    }
    assert expected.issubset(tables)


def test_db_health_endpoint():
    """Verify GET /api/health/db returns 200 when database is reachable."""
    app = _create_test_app()
    client = app.test_client()

    res = client.get("/api/health/db")
    assert res.status_code == 200
    assert res.get_json() == {"status": "ok", "database": "connected"}


def test_models_crud_and_relationships():
    """Verify creating and querying Student, Subject, Topic, Question, Assessment, and Progress."""
    app = _create_test_app()
    with app.app_context():
        student = Student(
            name="Test Student",
            email="student@example.com",
            password_hash="hashed_pw",
        )
        subject = Subject(
            slug="math",
            name="Mathematics",
            description="Algebra and geometry",
            emoji="➗",
            difficulty="medium",
        )
        db.session.add_all([student, subject])
        db.session.flush()

        enrollment = StudentEnrollment(student_id=student.id, subject_id=subject.id)
        topic = Topic(
            subject_id=subject.id,
            module_name="Algebra",
            title="Linear Equations",
            syllabus_content="Solving equations of the form ax + b = c.",
            order_index=1,
        )
        db.session.add_all([enrollment, topic])
        db.session.flush()

        question = Question(
            subject_id=subject.id,
            topic_id=topic.id,
            question_text="Solve 2x + 4 = 10",
            options=["x = 2", "x = 3", "x = 4", "x = 5"],
            correct_index=1,
            difficulty="easy",
            is_diagnostic=True,
        )
        db.session.add(question)
        db.session.flush()

        diag = DiagnosticResult(
            student_id=student.id,
            subject_id=subject.id,
            score=100.0,
            correct_count=1,
            wrong_count=0,
            total_questions=1,
            topic_breakdown={str(topic.id): {"score": 100.0, "status": "strong"}},
            weak_topics=[],
            strong_topics=[topic.id],
        )
        quiz = Quiz(
            subject_id=subject.id,
            topic_id=topic.id,
            title="Linear Equations Quick Check",
            question_ids=[question.id],
        )
        db.session.add_all([diag, quiz])
        db.session.flush()

        attempt = QuizAttempt(
            student_id=student.id,
            quiz_id=quiz.id,
            subject_id=subject.id,
            topic_id=topic.id,
            score=100.0,
            correct_count=1,
            total_questions=1,
        )
        progress = StudentProgress(
            student_id=student.id,
            subject_id=subject.id,
            topic_id=topic.id,
            mastery_score=95.0,
            status="completed",
            attempts_count=1,
        )
        plan = LearningPlan(
            student_id=student.id,
            subject_id=subject.id,
            plan_items=[{"topic_id": topic.id, "priority": "low", "status": "completed"}],
            generated_from_diagnostic_id=diag.id,
        )
        db.session.add_all([attempt, progress, plan])
        db.session.commit()

        assert student.to_dict()["email"] == "student@example.com"
        assert "password_hash" not in student.to_dict()
        assert subject.to_dict(enrolled=True)["topicCount"] == 1
        assert question.to_dict(include_answer=False).get("correctIndex") is None
        assert question.to_dict(include_answer=True)["correctIndex"] == 1
        assert len(student.progress_records) == 1
        assert len(student.learning_plans) == 1


def test_quiz_delete_preserves_quiz_attempts():
    """Deleting a Quiz must preserve QuizAttempt history with quiz_id=None."""
    app = _create_test_app()
    with app.app_context():
        student = Student(name="A", email="a@example.com", password_hash="h")
        subject = Subject(slug="phys", name="Physics")
        db.session.add_all([student, subject])
        db.session.flush()

        quiz = Quiz(subject_id=subject.id, title="Kinematics", question_ids=[])
        db.session.add(quiz)
        db.session.flush()

        attempt = QuizAttempt(
            student_id=student.id,
            quiz_id=quiz.id,
            subject_id=subject.id,
            score=80.0,
            correct_count=4,
            total_questions=5,
        )
        db.session.add(attempt)
        db.session.commit()
        attempt_id = attempt.id

        db.session.delete(quiz)
        db.session.commit()

        preserved = db.session.get(QuizAttempt, attempt_id)
        assert preserved is not None
        assert preserved.quiz_id is None
        assert preserved.score == 80.0


def test_db_name_validation_rejects_unsafe_identifiers():
    """ensure_mysql_database must reject invalid or unsafe database names."""
    for bad_name in ["bad; DROP TABLE users", "my-db", "db space", ""]:
        ok, err = ensure_mysql_database(f"mysql+pymysql://root:pw@localhost:3306/{bad_name}")
        assert ok is False
        assert err is not None


def test_production_error_masking():
    """When DEBUG is False, internal error details must not be exposed in JSON."""

    class ProdTestConfig(TestingConfig):
        DEBUG = False
        PROPAGATE_EXCEPTIONS = False

    app = create_app(ProdTestConfig)

    @app.get("/api/test-crash")
    def crash():
        raise RuntimeError("secret-db-connection-string")

    client = app.test_client()
    res = client.get("/api/test-crash")
    assert res.status_code == 500
    body = res.get_json()
    assert "secret-db-connection-string" not in body["message"]
    assert body["message"] == "An internal server error occurred."

