from flask import Blueprint, jsonify, session
from app.utills.download_report import download_report_file
from app.database.database_tabels import Report, User
import os
from flask import redirect

report_bp = Blueprint("report", __name__, url_prefix="/report")


@report_bp.route("/my-reports")
def my_reports():
    """Returns only the logged-in user's reports."""
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    reports = Report.query.filter_by(user_id=user_id).all()

    return jsonify({
        "reports": [
            {
                "report_id":    r.id,
                "media_id":     r.media_id,
                "report_path":  r.report_path,
                "created_at":   r.created_at.isoformat() if r.created_at else None,
                "download_url": f"/report/download/{r.media_id}"
            }
            for r in reports
        ]
    })


@report_bp.route("/all-reports")
def all_reports():
    if session.get("role") != "admin":
        return jsonify({"error": "Admin only"}), 403

    reports = Report.query.all()

    return jsonify({
        "reports": [
            {
                "report_id":    r.id,
                "user_id":      r.user_id,
                "media_id":     r.media_id,
                "report_path":  r.report_path,
                "created_at":   r.created_at.isoformat() if r.created_at else None,
                "download_url": f"/report/download/{r.media_id}"
            }
            for r in reports
        ]
    })


@report_bp.route("/download/<int:media_id>")
def download_report(media_id):
    user_id = session.get("user_id")
    role    = session.get("role")

    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    if role == "admin":
        report = Report.query.filter_by(media_id=media_id).first()
    else:
        report = Report.query.filter_by(user_id=user_id, media_id=media_id).first()

    if not report:
        return jsonify({"error": "Report not found"}), 404

    if not report.report_path:
        return jsonify({"error": "Report not found"}), 404

    return redirect(report.report_path + "?fl_attachment")