import cv2
import json
import base64
import requests
import tempfile
import os
from app.services.yolo_service import yolo_service
from app.services.tracker_service import track_objects, update_plate_memory
from app.services.number_plat_service import plate_detection_service
from app.services.ocr_service import read_number_plate
from app.utills.HELMET_voilation import detect_combined_violation
from app.services.accedent_detection import detect_accident, calculate_speed
from app.utills.night_problem import is_night_scene, enhance_night_frame
from app.database.database_tabels import MediaUpload, VehicleDetection, Violation, Accident
from app.extensions import db
from datetime import datetime


def generate_stream(app, user_id, video_path=None, stream_url=None):

    with app.app_context():

        original_path = video_path

        temp_video_path = None
        if video_path and video_path.startswith("http"):
            response = requests.get(video_path, stream=True)

            temp_file = tempfile.NamedTemporaryFile(delete=False, suffix=".mp4")

            for chunk in response.iter_content(chunk_size=1024):
                if chunk:
                    temp_file.write(chunk)

            temp_file.close()

            temp_video_path = temp_file.name
            video_path = temp_video_path

        media = MediaUpload(
            user_id=user_id,
            media_type="video" if video_path else "stream",
            file_path=original_path,
            stream_url=stream_url
        )
        db.session.add(media)
        db.session.commit()
        media_id = media.id

        cap = cv2.VideoCapture(video_path if video_path else stream_url)

        if not cap.isOpened():
            yield f"data: {json.dumps({'error': 'Cannot open video source'})}\n\n"
            return

        total_vehicles = 0
        total_violations = 0
        total_accidents = 0

        saved_track_ids = set()
        violation_done  = set()

        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break

            if is_night_scene(frame):
                frame = enhance_night_frame(frame)

            original_frame = frame.copy()
            frame, detections = yolo_service(frame)
            tracked_objects = track_objects(detections, frame)

            for obj in tracked_objects:
                center = (obj["box"][0], obj["box"][1])
                obj["speed"] = calculate_speed(obj["id"], center)

            try:
                plates = plate_detection_service(frame, tracked_objects)
                for p in plates:
                    crop = p.get("crop")
                    if crop is None or crop.size == 0:
                        continue
                    h, w = crop.shape[:2]
                    if h == 0 or w == 0:
                        continue

                    text = read_number_plate(crop)

                    if text:
                        vid = p["vehicle_id"]
                        update_plate_memory(vid, text)
                        for obj in tracked_objects:
                            if obj["id"] == vid:
                                obj["plate"] = text

            except Exception:
                pass  

            for obj in tracked_objects:
                if not obj.get("plate"):
                    from app.services.tracker_service import plate_memory
                    obj["plate"] = plate_memory.get(obj["id"], "N/A")

            trackid_to_dbid = {}

            VEHICLE_CLASSES = ["bus", "car", "microbus", "motorcycle", "pickup-van", "truck"]
            
            for obj in tracked_objects:
                if obj["class"] not in VEHICLE_CLASSES:
                    continue
                track_id = obj["id"]

                if track_id not in saved_track_ids:
                    vehicle = VehicleDetection(
                        media_id=media_id,
                        vehicle_type=obj["class"],
                        speed=round(float(obj.get("speed", 0)), 2),
                        plate_number=obj.get("plate") if obj.get("plate") != "N/A" else None,
                        plate_confidence=1.0
                    )
                    db.session.add(vehicle)
                    db.session.flush()
                    trackid_to_dbid[track_id] = vehicle.id
                    saved_track_ids.add(track_id)
                else:
                    if obj.get("plate") and obj["plate"] != "N/A":
                        existing = VehicleDetection.query.filter_by(
                            media_id=media_id
                        ).filter(VehicleDetection.id == trackid_to_dbid.get(track_id)).first()
                        if existing and not existing.plate_number:
                            existing.plate_number = obj["plate"]

            violations = detect_combined_violation(tracked_objects)
            for v in violations:
                track_id = v["vehicle_id"]
                if track_id not in violation_done and track_id in trackid_to_dbid:
                    violation = Violation(
                        vehicle_id=trackid_to_dbid[track_id],
                        violation_type=v["type"],
                        fine_amount=1000,
                        plate_number=None,
                        speed=round(float(v.get("speed", 0)), 2),
                        created_at=datetime.utcnow()
                    )
                    db.session.add(violation)
                    violation_done.add(track_id)
                    total_violations += 1

            accident_data = detect_accident(tracked_objects)
            if accident_data["accident"]:
                accident = Accident(
                    media_id=media_id,
                    description=f"Vehicles involved: {accident_data['vehicles']}"
                )
                db.session.add(accident)
                total_accidents += 1

            db.session.commit()
            total_vehicles += len(tracked_objects)

            def encode_frame(f):
                try:
                    resized = cv2.resize(f, (640, 360))
                    _, buf = cv2.imencode(".jpg", resized, [cv2.IMWRITE_JPEG_QUALITY, 60])
                    return base64.b64encode(buf).decode("utf-8")
                except Exception:
                    return None

            payload = {
                "original_frame":  encode_frame(original_frame),
                "processed_frame": encode_frame(frame),
                "vehicles": [
                    {
                        "id":    obj["id"],
                        "type":  obj["class"],
                        "plate": obj.get("plate", "N/A"),
                        "speed": round(float(obj.get("speed", 0)), 2),
                    }
                    for obj in tracked_objects
                    if obj["class"] in ["bus", "car", "microbus", "motorcycle", "pickup-van", "truck"]
                ],
                "violations": violations,
                "accident":   accident_data["accident"],
            }

            yield f"data: {json.dumps(payload)}\n\n"

        cap.release()

        if temp_video_path:
            try:
                os.remove(temp_video_path)
            except:
                pass

        yield f"data: {json.dumps({'summary': True, 'total_vehicles': total_vehicles, 'total_violations': total_violations, 'total_accidents': total_accidents, 'media_id': media_id})}\n\n"