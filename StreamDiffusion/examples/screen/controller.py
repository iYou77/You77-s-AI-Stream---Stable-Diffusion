# controller.py
# This is the ONLY file you should run.
# It acts as the server and controls the screen capture script.

from flask import Flask, jsonify
from flask_cors import CORS
import subprocess
import threading
import os
import signal

app = Flask(__name__)
CORS(app)

# Get the absolute path to the main.py script in the same directory
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
STREAM_DIFFUSION_SCRIPT = os.path.join(SCRIPT_DIR, "main.py")

screen_process = None
lock = threading.Lock()

@app.route("/start-screen", methods=["POST"])
def start_screen():
    """Starts the visual screen capture process (main.py)."""
    global screen_process
    with lock:
        if screen_process and screen_process.poll() is None:
            return jsonify({"status": "already running"}), 400
        
        try:
            print(f"Attempting to start visual process: {STREAM_DIFFUSION_SCRIPT}")
            # This command simply runs the python script.
            # The script itself (main.py) is now responsible for creating its own window.
            cmd = ["python", STREAM_DIFFUSION_SCRIPT]
            
            # Run the Python script directly. It will open its own window.
            screen_process = subprocess.Popen(cmd)
            
            print(f"Started process with PID: {screen_process.pid}")
            return jsonify({"status": "started"}), 200
        except Exception as e:
            print(f"Error starting process: {e}")
            return jsonify({"error": str(e)}), 500

@app.route("/stop-screen", methods=["POST"])
def stop_screen():
    """Stops the visual screen capture process."""
    global screen_process
    with lock:
        if not screen_process or screen_process.poll() is not None:
            return jsonify({"status": "not running"}), 400
        try:
            print(f"Stopping process with PID: {screen_process.pid}")
            # Terminate the process gracefully
            screen_process.terminate()
            try:
                # Wait for the process to terminate
                screen_process.wait(timeout=5)
                print("Process terminated successfully.")
            except subprocess.TimeoutExpired:
                # If it doesn't terminate, force kill it
                print("Process did not terminate gracefully, forcing kill.")
                screen_process.kill()

            screen_process = None
            return jsonify({"status": "stopped"}), 200
        except Exception as e:
            print(f"Error stopping process: {e}")
            return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    # Make sure to run this file to control the app.
    # Do NOT run main.py directly.
    app.run(host="0.0.0.0", port=5001)
