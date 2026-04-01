from flask import Blueprint, jsonify, session
from functools import wraps
from app.database.database_tabels import User, VehicleDetection, Report

admin_bp = Blueprint("admin", __name__, url_prefix="/admin")


def admin_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if session.get("role") != "admin":
            return jsonify({"error": "Admin only"}), 403
        return f(*args, **kwargs)
    return decorated


@admin_bp.route("/dashboard")
@admin_required
def dashboard():
    from app.database.database_tabels import Report
    return jsonify({
        "users":          User.query.count(),
        "verified_users": User.query.filter_by(is_verified=True).count(),
        "logs":           VehicleDetection.query.count(),
        "reports":        Report.query.count(),
    })


@admin_bp.route("/users")
@admin_required
def users():
    return jsonify([
        {
            "id":    u.id,
            "name":  u.name,
            "email": u.email,
            "role":  u.role,
            "is_verified": u.is_verified,
            "created_at":  u.created_at.isoformat() if u.created_at else None,
            "reports": [
                {
                    "id":          r.id,
                    "media_id":    r.media_id,
                    "report_path": r.report_path,
                    # FIX: datetime must be serialized to string or jsonify crashes
                    "created_at":  r.created_at.isoformat() if r.created_at else None,
                    "download_url": f"/report/download/{r.media_id}"
                }
                for r in u.reports
            ]
        }
        for u in User.query.all()
    ])