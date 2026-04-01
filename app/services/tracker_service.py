from deep_sort_realtime.deepsort_tracker import DeepSort

tracker = DeepSort(max_age=60)

plate_memory = {}


def track_objects(detections, frame):

    tracks_input = []

    for det in detections:
        x, y, w, h = det["box"]
        conf        = det["confidence"]
        tracks_input.append(([x, y, w, h], conf, det["class"]))

    tracks = tracker.update_tracks(tracks_input, frame=frame)

    tracked_objects = []

    for track in tracks:
        if not track.is_confirmed():
            continue

        track_id = track.track_id

        l, t, r, b = track.to_ltrb()
        x  = int(l)
        y  = int(t)
        w  = int(r - l)
        h  = int(b - t)

        if w <= 0 or h <= 0:
            continue

        obj = {
            "id":    track_id,
            "box":   (x, y, w, h),   
            "class": track.get_det_class(),
            "plate": plate_memory.get(track_id, None),
        }

        tracked_objects.append(obj)

    return tracked_objects


def update_plate_memory(track_id, plate_text):
    """Call this after OCR reads a plate — stores it for future frames."""
    if plate_text and len(plate_text) >= 4:
        plate_memory[track_id] = plate_text