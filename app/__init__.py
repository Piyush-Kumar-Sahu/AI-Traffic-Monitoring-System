import os
from flask import Flask
from dotenv import load_dotenv
from app.extensions import db, migrate
from flask_mail import Mail
from flask_cors import CORS  
from app.extensions import db
import cloudinary
import os
from dotenv import load_dotenv

# Import all models from database
from app.database.database_tabels import User
from app.database.database_tabels import MediaUpload
from app.database.database_tabels import VehicleDetection
from app.database.database_tabels import Violation
from app.database.database_tabels import Accident
from app.database.database_tabels import Report

load_dotenv()
mail = Mail()

def create_app():
    app = Flask(__name__)

    app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "dev-secret-change-in-production")

    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL")
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    app.config["MAIL_SERVER"] = "smtp.gmail.com"
    app.config["MAIL_PORT"] = 587
    app.config["MAIL_USE_TLS"] = True
    app.config["MAIL_USERNAME"] = os.getenv("MAIL_USERNAME")
    app.config["MAIL_PASSWORD"] = os.getenv("MAIL_PASSWORD")
    app.config["MAIL_DEFAULT_SENDER"] = os.getenv("MAIL_USERNAME")

    CORS(app, supports_credentials=True, origins=["http://localhost:5173"])

    db.init_app(app)
    migrate.init_app(app, db)
    mail.init_app(app)

    with app.app_context():
        db.create_all()

    cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET")
    )

    from app.routes.auth import auth_bp
    from app.routes.admin import admin_bp
    from app.routes.main_routes import main_bp
    from app.routes.download_report import report_bp
    from app.routes.data_analyze import stream_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(main_bp)
    app.register_blueprint(report_bp)
    app.register_blueprint(stream_bp)
    return app