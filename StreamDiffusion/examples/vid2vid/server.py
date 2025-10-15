# server.py
# This is the server you will run with 'python server.py'

import os
import subprocess
import uuid
from flask import Flask, request, jsonify, send_file, Response
from flask_cors import CORS
import re

app = Flask(__name__)
CORS(app)

# --- Configuration ---
# Assumes server.py is inside the 'vid2vid' folder
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")
OUTPUT_FOLDER = os.path.join(BASE_DIR, "outputs")
PROCESSING_SCRIPT = os.path.join(BASE_DIR, "main.py")

os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

# --- The Ranged Response Helper (This is the magic for streaming) ---
def ranged_response(file_path):
    file_size = os.path.getsize(file_path)
    range_header = request.headers.get('Range', None)
    
    start = 0
    end = file_size - 1
    
    if range_header:
        range_match = re.search(r'bytes=(\d+)-(\d*)', range_header)
        if range_match:
            start = int(range_match.group(1))
            if range_match.group(2):
                end = int(range_match.group(2))
    
    length = end - start + 1
    
    with open(file_path, 'rb') as f:
        f.seek(start)
        chunk = f.read(length)

    resp = Response(chunk, 206, mimetype='video/mp4', content_type='video/mp4', direct_passthrough=True)
    resp.headers.add('Content-Range', f'bytes {start}-{end}/{file_size}')
    resp.headers.add('Accept-Ranges', 'bytes')
    resp.headers.add('Content-Length', str(length))
    return resp

# --- API Endpoints ---
@app.route("/vid2vid", methods=["POST"])
def vid2vid():
    if "video" not in request.files:
        return jsonify({"error": "No video file part"}), 400

    video_file = request.files["video"]
    prompt_text = request.form.get("prompt", "anime style") # Get prompt from form

    if video_file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    # Create unique filenames
    unique_id = str(uuid.uuid4())
    input_filename = f"{unique_id}_input.mp4"
    output_filename = f"{unique_id}_output.mp4"
    input_path = os.path.join(UPLOAD_FOLDER, input_filename)
    output_path = os.path.join(OUTPUT_FOLDER, output_filename)

    video_file.save(input_path)

    try:
        print(f"Processing '{input_path}' with prompt: '{prompt_text}'")
        # --- This now correctly uses the prompt from the frontend ---
        result = subprocess.run(
            [
                "python", PROCESSING_SCRIPT,
                input_path,
                "--output", output_path,
                "--prompt", prompt_text,
                "--acceleration", "xformers" # Ensure acceleration is used
            ],
            check=True,
            capture_output=True,
            text=True
        )
        print("Subprocess finished successfully.")
        print("STDOUT:", result.stdout)
    except subprocess.CalledProcessError as e:
        print(f"ERROR: Subprocess failed.")
        print("STDERR:", e.stderr)
        return jsonify({"error": f"Processing failed: {e.stderr}"}), 500

    # Return the path for the client to fetch the video
    return jsonify({"outputPath": f"outputs/{output_filename}"}), 200

@app.route("/outputs/<path:filename>")
def serve_output(filename):
    """This endpoint now uses the ranged_response helper to support streaming."""
    file_path = os.path.join(OUTPUT_FOLDER, filename)
    if not os.path.exists(file_path):
        return "File not found", 404
    return ranged_response(file_path)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)
