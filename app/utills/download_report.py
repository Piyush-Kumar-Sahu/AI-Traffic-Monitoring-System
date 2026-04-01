from flask import send_file, jsonify
import os

_THIS_DIR    = os.path.dirname(os.path.abspath(__file__))   
_APP_DIR     = os.path.dirname(_THIS_DIR)                   
PROJECT_ROOT = os.path.dirname(_APP_DIR)                    


def download_report_file(file_path):
    if not os.path.isabs(file_path):
        file_path = os.path.join(PROJECT_ROOT, file_path)

    file_path = os.path.normpath(file_path)

    if not os.path.exists(file_path):
        return jsonify({"error": f"Report file not found: {file_path}"}), 404

    return send_file(file_path, as_attachment=True)