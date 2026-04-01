from flask import Blueprint, Response, request, session, jsonify, current_app
from app.services.generate_stream import generate_stream
from app.extensions import db
from app.database.database_tabels import Report, User, MediaUpload
from app.services.report_service import generate_user_report
from app.utills.notification import send_report_message
from werkzeug.utils import secure_filename
import cloudinary.uploader
import tempfile
import os

stream_bp = Blueprint("stream", __name__, url_prefix="/api/stream")


@stream_bp.route("/upload", methods=["POST"])
def upload_video():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    file = request.files["file"]

    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".mp4")
    file.save(temp_file.name)
    
    result = cloudinary.uploader.upload_large(
    temp_file.name,
    resource_type="video",
    chunk_size=6000000,   # chunks 6MB
    folder="traffic_ai"
)

    file_url = result.get("secure_url")

    try:
        os.remove(temp_file.name)
    except:
        pass

    media = MediaUpload(
        user_id=user_id,
        file_path=file_url
    )
    db.session.add(media)
    db.session.commit()

    return jsonify({
        "file_url": file_url,
        "media_id": media.id
    }), 200


@stream_bp.route("/live")
def live_stream():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    video      = request.args.get("video")
    stream_url = request.args.get("stream_url")

    if not video and not stream_url:
        return jsonify({"error": "Provide video or stream_url param"}), 400

    app = current_app._get_current_object()

    return Response(
        generate_stream(app=app, user_id=user_id, video_path=video, stream_url=stream_url),
        mimetype="text/event-stream",
        headers={
            "Cache-Control":     "no-cache",
            "X-Accel-Buffering": "no",
        }
    )


@stream_bp.route("/analyze", methods=["POST"])
def analyze_stream():
    user_id = session.get("user_id")
    if not user_id:
        return jsonify({"error": "Unauthorized"}), 401

    data       = request.get_json()
    media_id   = data.get("media_id")
    vehicles   = data.get("vehicles", 0)
    violations = data.get("violations", 0)
    accidents  = data.get("accidents", 0)

    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404

    report_path = generate_user_report(user_id, media_id)

    report = Report(
        user_id=user_id,
        media_id=media_id,
        report_path=report_path
    )
    db.session.add(report)
    db.session.commit()

    send_report_message(user.email, report_path, {
        "vehicles":   vehicles,
        "violations": violations,
        "accidents":  accidents,
    })

    return jsonify({"message": "Analysis completed"}), 200