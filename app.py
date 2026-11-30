"""Flask application entry point for the Adaptive Learning & Assessment System."""
from datetime import datetime, timezone
from flask import Flask, jsonify
from flask_cors import CORS
from sqlalchemy.exc import SQLAlchemyError

from config import Config
from database import check_db_connection, create_tables, ensure_mysql_database, init_db
from routes.auth import auth_bp


def create_app(config_class=Config):
    """Create and configure the Flask application instance."""
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Enable CORS for the React + Vite frontend
    CORS(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )

    # Initialize SQLAlchemy and register all ORM models
    init_db(app)

    # Register API Blueprints
    app.register_blueprint(auth_bp)

    # ── Health & Database Diagnostics ──
    @app.get("/api/health")
    def health_check():
        """Health check endpoint to verify the Flask backend is running."""
        return jsonify(
            {
                "status": "ok",
                "service": "adaptive-learning-backend",
                "timestamp": datetime.now(timezone.utc).isoformat(),
            }
        ), 200

    @app.get("/api/health/db")
    def db_health_check():
        """Verify MySQL/database connectivity."""
        ok, error = check_db_connection(app)
        if not ok:
            app.logger.error("Database health check failed: %s", error)
            payload = {"status": "error", "database": "disconnected"}
            if app.debug:
                payload["error"] = error
            return jsonify(payload), 503
        return jsonify(
            {
                "status": "ok",
                "database": "connected",
            }
        ), 200

    # ── Global JSON Error Handlers ──
    @app.errorhandler(400)
    def handle_bad_request(err):
        return jsonify({"error": "Bad request", "message": str(err)}), 400

    @app.errorhandler(404)
    def handle_not_found(err):
        return jsonify({"error": "Not found", "message": "Resource not found"}), 404

    @app.errorhandler(SQLAlchemyError)
    def handle_db_error(err):
        app.logger.exception("Database error occurred: %s", err)
        message = str(err) if app.debug else "A database error occurred."
        return jsonify({"error": "Database error", "message": message}), 500

    @app.errorhandler(500)
    def handle_server_error(err):
        app.logger.exception("Unhandled server error: %s", err)
        message = str(err) if app.debug else "An internal server error occurred."
        return jsonify({"error": "Internal server error", "message": message}), 500

    # ── CLI Commands ──
    @app.cli.command("init-db")
    def init_db_command():
        """Create the MySQL database (if needed) and all tables."""
        ok, err = ensure_mysql_database(app.config["SQLALCHEMY_DATABASE_URI"])
        if not ok:
            raise SystemExit(f"Failed to ensure MySQL database: {err}")
        create_tables(app)
        print("Database tables initialized successfully.")

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=app.config["PORT"], debug=app.config["DEBUG"])
