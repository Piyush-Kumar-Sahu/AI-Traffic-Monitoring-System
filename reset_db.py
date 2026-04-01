from app import create_app
from app.extensions import db
 
app = create_app()
 
with app.app_context():
    db.drop_all()
    db.create_all()
    print("database reset successfully!")
    print("All tables dropped and recreated.")
    print("Now restart Flask and register a fresh account.")