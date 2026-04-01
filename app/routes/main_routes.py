from flask import Blueprint, jsonify, request, session, send_from_directory
from app.extensions import db
from app.utills.email_for_contact import send_contact_email
from app.database.database_tabels import User, Report, MediaUpload
import os 

main_bp = Blueprint("main", __name__)

_THIS_DIR    = os.path.dirname(os.path.abspath(__file__))          
_APP_DIR     = os.path.dirname(_THIS_DIR)                          
_PROJECT_DIR = os.path.dirname(_APP_DIR)                           
MEDIA_DIR    = os.path.join(
    _PROJECT_DIR, "frontend", "Generate Frontend Design", "public", "media"
)

@main_bp.route("/media/<path:filename>")
def serve_media(filename):
    """Serve photo and resume PDF from frontend/public/media/"""
    if not os.path.exists(MEDIA_DIR):
        return jsonify({"error": "Media folder not found"}), 404
    return send_from_directory(MEDIA_DIR, filename)
 

@main_bp.route("/")
def dashboard():
    return jsonify({
        "message": "Welcome to AI Traffic Monitoring System",
        "status":  "Running"
    })


@main_bp.route("/about")
def about():
    return jsonify({
        "project":     "AI Traffic Monitoring System",
        "description": "Detects vehicles, violations, and accidents using AI models.",
        "technologies": ["YOLO", "DeepSORT", "OCR", "Flask", "PostgreSQL"],
    })

@main_bp.route("/api/contact", methods=["POST"])
def contact():
    data    = request.get_json()
    name    = data.get("name")
    email   = data.get("email")
    message = data.get("message")

    if not message:
        return jsonify({"error": "Message required"}), 400

    send_contact_email(name, email, message)
    return jsonify({"message": "Message sent successfully"})

@main_bp.route("/api/developer", methods=["GET"])
def get_developer():
    return jsonify({
        "name":        "Piyush Kumar Sahu",
        "role":        "AI Research Engineer & Full Stack Developer",
        "education":   "B.Tech in Artificial Intelligence",
        "university":  "Institute of Advanced Research, Gandhinagar",
        "description": "Passionate about building AI-based real-world systems like traffic monitoring, computer vision, and full stack applications.",
        "image":       "/media/photo.jpeg",       
        "resume":      "/media/resume.pdf",
        "github":      "https://github.com/Piyush-Kumar-Sahu",
        "linkedin":    "https://www.linkedin.com/in/piyush-kumar-sahu-python",
        "portfolio":      "https://piyush-kumar-sahu-portfolio.onrender.com/",
        "skills":      ["Python", "C++", "Machine Learning", "Deep Learning",
                        "Computer Vision", "Flask", "Django", "React", "SQL", "OpenCV"],
    })


@main_bp.route("/profile")
def user_profile():
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    user        = User.query.get(user_id)
    total_usage = MediaUpload.query.filter_by(user_id=user_id).count()
    reports     = Report.query.filter_by(user_id=user_id).all()

    report_list = [
        {
            "report_id":    r.id,
            "media_id":     r.media_id,
            "report_path":  r.report_path,
            "created_at":   r.created_at.isoformat() if r.created_at else None,
            "download_url": f"/report/download/{r.media_id}"
        }
        for r in reports
    ]

    return jsonify({
        "user": {
            "id":         user.id,
            "name":       user.name,
            "username":   user.user_name,
            "role":       user.role,
            "created_at": user.created_at.isoformat() if user.created_at else None,
        },
        "stats": {
            "total_usage":   total_usage,
            "total_reports": len(report_list)
        },
        "reports": report_list
    })