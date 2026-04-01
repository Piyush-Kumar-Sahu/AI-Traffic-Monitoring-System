import os
from datetime import datetime
from app.database.database_tabels import User, MediaUpload, VehicleDetection, Violation, Accident
from app.extensions import db
import cloudinary.uploader
import tempfile

_THIS_DIR   = os.path.dirname(os.path.abspath(__file__))          
_APP_DIR    = os.path.dirname(_THIS_DIR)                          
PROJECT_ROOT = os.path.dirname(_APP_DIR)                          

def generate_user_report(user_id, media_id=None):

    user = User.query.get(user_id)
    if not user:
        return None

    media_type = "Unknown"
    if media_id:
        media = MediaUpload.query.get(media_id)
        if media:
            media_type = media.media_type

    vehicles   = VehicleDetection.query.filter_by(media_id=media_id).all() if media_id else []
    violations = Violation.query.join(VehicleDetection).filter(
        VehicleDetection.media_id == media_id
    ).all() if media_id else []
    accidents  = Accident.query.filter_by(media_id=media_id).all() if media_id else []

    temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".txt")
    filepath = temp_file.name

    with open(filepath, "w") as f:
        f.write("====== TRAFFIC AI REPORT ======\n\n")
        f.write(f"Name       : {user.name}\n")
        f.write(f"Username   : {user.user_name}\n")
        f.write(f"Email      : {user.email}\n")
        f.write(f"Media Type : {media_type}\n")
        f.write(f"Generated  : {datetime.utcnow()}\n\n")

        f.write("------ SUMMARY ------\n")
        f.write(f"Total Vehicles   : {len(vehicles)}\n")
        f.write(f"Total Violations : {len(violations)}\n")
        f.write(f"Total Accidents  : {len(accidents)}\n\n")

        f.write("------ VEHICLE DETAILS ------\n")
        f.write(f"{'ID':<6} | {'Type':<15} | {'Plate':<15} | {'Speed':<10} | {'Violation':<10} | Accident\n")
        f.write("-" * 75 + "\n")

        violation_vehicle_ids = {v.vehicle_id for v in violations}

        for v in vehicles:
            plate          = v.plate_number if v.plate_number else "N/A"
            violation_flag = "Yes" if v.id in violation_vehicle_ids else "No"
            accident_flag  = "Yes" if any(a.media_id == v.media_id for a in accidents) else "No"
            speed          = f"{v.speed:.2f}" if v.speed else "N/A"
            f.write(f"{v.id:<6} | {v.vehicle_type:<15} | {plate:<15} | {speed:<10} | {violation_flag:<10} | {accident_flag}\n")

        if violations:
            f.write("\n------ VIOLATION DETAILS ------\n")
            for viol in violations:
                f.write(f"Violation ID : {viol.id}\n")
                f.write(f"Type         : {viol.violation_type}\n")
                f.write(f"Fine Amount  : Rs.{viol.fine_amount}\n")
                f.write(f"Created At   : {viol.created_at}\n\n")

        if accidents:
            f.write("\n------ ACCIDENT DETAILS ------\n")
            for acc in accidents:
                f.write(f"Accident ID  : {acc.id}\n")
                f.write(f"Location     : {acc.location}\n")
                f.write(f"Severity     : {acc.severity or 'Unknown'}\n")
                f.write(f"Description  : {acc.description}\n")
                f.write(f"Detected At  : {acc.detected_at}\n\n")

    result = cloudinary.uploader.upload(
        filepath,
        resource_type="raw",   
        folder="traffic_reports"
    )

    report_url = result.get("secure_url") + "?fl_attachment=true"

    try:
        os.remove(filepath)
    except:
        pass

    return report_url