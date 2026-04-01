import uuid
import datetime

VIOLATION_RULES = {
    "overspeeding": 1500,
    "no_helmet": 500,
    "accident_detected": 0
}


def generate_challan(vehicle_number, violation_type, location):

    fine = VIOLATION_RULES.get(violation_type, 0)

    challan = {
        "challan_id": str(uuid.uuid4())[:8],
        "vehicle_number": vehicle_number,
        "violation": violation_type,
        "fine": fine,
        "location": location,
        "time": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

    return challan