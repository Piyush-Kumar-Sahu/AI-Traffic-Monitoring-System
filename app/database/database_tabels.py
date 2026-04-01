from app.extensions import db
from datetime import datetime
 
class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(20), nullable=False)
    user_name = db.Column(db.String(20), nullable=False, unique=True)
    email = db.Column(db.String(120), nullable=False, unique=True)
    password = db.Column(db.String(255), nullable=True)
    is_admin = db.Column(db.Boolean, default=False)
    otp = db.Column(db.String(6))
    is_verified = db.Column(db.Boolean, default=False)
    role = db.Column(db.String(20), default="user")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    media_uploads = db.relationship("MediaUpload", backref="user", lazy=True)
    reports = db.relationship("Report", backref="user", lazy=True)


class MediaUpload(db.Model):
    __tablename__ = "media_uploads"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    media_type = db.Column(db.String(10))  
    file_path = db.Column(db.Text)
    stream_url = db.Column(db.Text)

    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)

    vehicles = db.relationship("VehicleDetection", backref="media", lazy=True)
    accidents = db.relationship("Accident", backref="media", lazy=True)
    reports = db.relationship("Report", backref="media", lazy=True)


class VehicleDetection(db.Model):
    __tablename__ = "vehicle_detections"

    id = db.Column(db.Integer, primary_key=True)
    media_id = db.Column(db.Integer, db.ForeignKey("media_uploads.id"), nullable=False)

    vehicle_type = db.Column(db.String(20))
    speed = db.Column(db.Float)

    plate_number = db.Column(db.String(20))
    plate_confidence = db.Column(db.Float)

    detected_at = db.Column(db.DateTime, default=datetime.utcnow)
    violations = db.relationship("Violation", backref="vehicle", lazy=True)


class Violation(db.Model):
    __tablename__ = "violations"

    id = db.Column(db.Integer, primary_key=True)
    vehicle_id = db.Column(db.Integer, db.ForeignKey("vehicle_detections.id"), nullable=False)

    violation_type = db.Column(db.String(50)) 
    fine_amount = db.Column(db.Float)
    is_paid = db.Column(db.Boolean, default=False)

    plate_number = db.Column(db.String(20))
    speed = db.Column(db.Float)

    email_sent = db.Column(db.Boolean, default=False)
    email_sent_at = db.Column(db.DateTime)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Accident(db.Model):
    __tablename__ = "accidents"

    id = db.Column(db.Integer, primary_key=True)
    media_id = db.Column(db.Integer, db.ForeignKey("media_uploads.id"), nullable=False)

    location = db.Column(db.Text, default="Online")
    severity = db.Column(db.String(20))
    responsible = db.Column(db.Text)
    description = db.Column(db.Text)

    detected_at = db.Column(db.DateTime, default=datetime.utcnow)


class Report(db.Model):
    __tablename__ = "reports"

    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    media_id = db.Column(db.Integer, db.ForeignKey("media_uploads.id"))

    report_path = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)