import math

previous_positions = {}
previous_speeds = {}
stopped_frames = {}

def check_collision(box1, box2):
    x1, y1, w1, h1 = box1
    x2, y2, w2, h2 = box2

    if (x1 < x2 + w2 and
        x1 + w1 > x2 and
        y1 < y2 + h2 and
        y1 + h1 > y2):
        return True

    return False

def calculate_speed(vehicle_id, current_center):

    if vehicle_id in previous_positions:
        prev_center = previous_positions[vehicle_id]

        distance = math.sqrt(
            (current_center[0] - prev_center[0])**2 +
            (current_center[1] - prev_center[1])**2
        )

        previous_positions[vehicle_id] = current_center

        
        previous_speeds[vehicle_id] = distance

        return distance

    previous_positions[vehicle_id] = current_center
    previous_speeds[vehicle_id] = 0
    return 0

def detect_accident(detections):

    accident_detected = False
    accident_vehicles = set()

    for obj in detections:
        vid = obj["id"]
        speed = obj["speed"]

        
        if speed < 5:
            stopped_frames[vid] = stopped_frames.get(vid, 0) + 1
        else:
            stopped_frames[vid] = 0

    
    for i in range(len(detections)):
        for j in range(i+1, len(detections)):

            obj1 = detections[i]
            obj2 = detections[j]

            collision = check_collision(obj1["box"], obj2["box"])

            if collision:

                speed_drop1 = previous_speeds.get(obj1["id"], 0) > 20 and obj1["speed"] < 5
                speed_drop2 = previous_speeds.get(obj2["id"], 0) > 20 and obj2["speed"] < 5

                stopped1 = stopped_frames.get(obj1["id"], 0) > 3
                stopped2 = stopped_frames.get(obj2["id"], 0) > 3

                if (speed_drop1 or speed_drop2) and (stopped1 or stopped2):
                    accident_detected = True
                    accident_vehicles.add(obj1["id"])
                    accident_vehicles.add(obj2["id"])

    return {
        "accident": accident_detected,
        "vehicles": list(accident_vehicles)
    } 