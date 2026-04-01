def is_inside(boxA, boxB):
    xA, yA, wA, hA = boxA
    xB, yB, wB, hB = boxB

    center_x = xA + wA // 2
    center_y = yA + hA // 2

    return (xB < center_x < xB + wB) and (yB < center_y < yB + hB)


# SPEED voilation check function
def detect_speed_violation(detections, speed_limit=80):
    violations = []

    for obj in detections:
        if obj["class"] == "motorcycle":   
            speed = obj.get("speed", 0)

            if speed > speed_limit:
                violations.append({
                    "vehicle_id": obj["id"],
                    "type": "speed_violation",
                    "speed": speed
                })

    return violations


# HELMET volilation check function
def detect_helmet_violation(detections):
    violations = []

    motorcycles = [d for d in detections if d["class"] == "motorcycle"]
    heads = [d for d in detections if "face" in d["class"]]   # ✅ FIXED

    for bike in motorcycles:
        bike_box = bike["box"]

        matched_head = None

        for head in heads:
            if is_inside(head["box"], bike_box):
                matched_head = head
                break

        if matched_head:
            helmet_class = matched_head["class"]

            if helmet_class in ["faceWithNoHelmet", "faceWithBadHelmet"]:  # ✅ FIXED
                violations.append({
                    "vehicle_id": bike["id"],
                    "type": "helmet_violation",
                    "helmet_type": helmet_class
                })

    return violations


# COMBINED VIOLATION check function for speed and helmet
def detect_combined_violation(detections):
    violations = []

    motorcycles = [d for d in detections if d["class"] == "motorcycle"]  
    heads = [d for d in detections if "face" in d["class"]]              

    for bike in motorcycles:
        bike_box = bike["box"]
        speed = bike.get("speed", 0)

        matched_head = None

        for head in heads:
            if is_inside(head["box"], bike_box):
                matched_head = head
                break

        if matched_head:
            helmet_class = matched_head["class"]

            if helmet_class in ["faceWithNoHelmet", "faceWithBadHelmet"] and speed > 80:  
                violations.append({
                    "vehicle_id": bike["id"],
                    "type": "helmet+speed_violation",
                    "speed": speed,
                    "helmet_type": helmet_class
                })

    return violations