from ultralytics import YOLO
import cv2

plate_model = YOLO("models/best-number-plat.pt")

def plate_detection_service(frame, tracked_objects, conf_threshold=0.4):

    results_data = []

    for obj in tracked_objects:

        if obj["class"] not in ["car", "motorcycle", "bus", "truck"]:
            continue

        vehicle_id = obj["id"]

        x, y, w, h = obj["box"]
        x1, y1, x2, y2 = int(x), int(y), int(x + w), int(y + h)

        fh, fw = frame.shape[:2]
        x1 = max(0, x1)
        y1 = max(0, y1)
        x2 = min(fw, x2)
        y2 = min(fh, y2)

        if x2 <= x1 or y2 <= y1:
            continue

        vehicle_crop = frame[y1:y2, x1:x2]

        if vehicle_crop.size == 0:
            continue

        try:
            results = plate_model(vehicle_crop)[0]
        except Exception:
            continue

        for box in results.boxes:
            conf = float(box.conf[0])
            if conf < conf_threshold:
                continue

            px1, py1, px2, py2 = map(int, box.xyxy[0])

            if px2 <= px1 or py2 <= py1:
                continue

            plate_crop = vehicle_crop[py1:py2, px1:px2]

            if plate_crop.size == 0:
                continue

            results_data.append({
                "vehicle_id": vehicle_id,
                "box": (x1 + px1, y1 + py1, px2 - px1, py2 - py1),
                "crop": plate_crop
            })

    return results_data