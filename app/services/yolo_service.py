from ultralytics import YOLO
import cv2

model = YOLO("models/best-vehical.pt")


def yolo_service(frame, conf_threshold=0.01):

    results = model(frame)[0]

    detections = []

    for box in results.boxes:
        conf = float(box.conf[0])

        if conf < conf_threshold:
            continue

        cls_id = int(box.cls[0])
        class_name = model.names[cls_id]

        x1, y1, x2, y2 = map(int, box.xyxy[0])
        w = x2 - x1
        h = y2 - y1

        detections.append({
            "class": class_name,
            "confidence": conf,
            "box": (x1, y1, w, h)
        })

        cv2.rectangle(frame, (x1, y1), (x2, y2), (0,255,0), 2)
        cv2.putText(frame, class_name, (x1, y1-10),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0,255,0), 2)

    return frame, detections