"""Database initialization and SQLAlchemy instance."""
import re
from urllib.parse import urlparse
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

db = SQLAlchemy()
_VALID_DB_NAME_RE = re.compile(r"^[A-Za-z0-9_]{1,64}$")


def init_db(app: Flask) -> None:
    """Bind SQLAlchemy to the Flask app and register all ORM models."""
    db.init_app(app)

    # Import models so SQLAlchemy registers all tables on db.metadata
    import models  # noqa: F401


def ensure_mysql_database(database_uri: str) -> tuple[bool, str | None]:
    """Create the target MySQL database if it does not already exist.

    Only runs when the configured URI uses the ``mysql+pymysql`` dialect.
    Returns ``(True, None)`` on success or when using a non-MySQL URI (e.g. SQLite).
    """
    if not database_uri.startswith("mysql"):
        return True, None

    try:
        import pymysql

        parsed = urlparse(database_uri.replace("mysql+pymysql://", "mysql://", 1))
        db_name = parsed.path.lstrip("/")
        if not db_name:
            return False, "No database name specified in DATABASE_URL."
        if not _VALID_DB_NAME_RE.fullmatch(db_name):
            return False, (
                "Invalid database name. Only letters, numbers, and underscores "
                "(1-64 characters) are allowed."
            )

        conn = pymysql.connect(
            host=parsed.hostname or "localhost",
            port=parsed.port or 3306,
            user=parsed.username or "root",
            password=parsed.password or "",
            charset="utf8mb4",
        )
        try:
            with conn.cursor() as cursor:
                cursor.execute(
                    f"CREATE DATABASE IF NOT EXISTS `{db_name}` "
                    "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
                )
            conn.commit()
        finally:
            conn.close()
        return True, None
    except Exception as exc:  # pragma: no cover - depends on local MySQL server
        return False, str(exc)


def create_tables(app: Flask) -> None:
    """Create all database tables defined by SQLAlchemy models."""
    with app.app_context():
        db.create_all()


def check_db_connection(app: Flask) -> tuple[bool, str | None]:
    """Verify database connectivity by executing a lightweight SELECT 1 query."""
    try:
        with app.app_context():
            db.session.execute(text("SELECT 1"))
        return True, None
    except SQLAlchemyError as exc:
        return False, str(exc)
    except Exception as exc:
        return False, str(exc)
