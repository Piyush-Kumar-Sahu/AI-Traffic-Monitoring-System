from app import create_app
from admin_generator import create_admin   

app = create_app()

if __name__ == "__main__":
    with app.app_context():
        create_admin()
    app.run(debug=True)
