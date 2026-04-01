from app.extensions import db
from app.database.database_tabels import User
from werkzeug.security import generate_password_hash
from app import create_app
import os
from dotenv import load_dotenv

load_dotenv()


def create_admin():
    admin_name     = os.getenv("ADMIN_NAME")
    admin_username = os.getenv("ADMIN_USERNAME")
    admin_email    = os.getenv("ADMIN_EMAIL")
    admin_password = os.getenv("ADMIN_PASSWORD")

    admin = User.query.filter_by(user_name=admin_username).first()

    if admin:
        print("Admin already exists")
        return

    admin = User(
        name=admin_name,
        user_name=admin_username,
        email=admin_email,
        password=generate_password_hash(admin_password),
        is_admin=True,
        is_verified=True,
        role="admin"
    )

    db.session.add(admin)
    db.session.commit()

    print("Admin created successfully")
