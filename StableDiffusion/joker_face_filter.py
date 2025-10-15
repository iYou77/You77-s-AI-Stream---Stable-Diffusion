import cv2
import requests
import base64
import numpy as np
import threading
import time

class LiveAIFilter:
    """
    Applies transparent, feature-specific AI filters to a live webcam feed
    using a reliable green-screen method.
    """
    def __init__(self):
        # --- Main Configuration ---
        self.API_URL = "http://127.0.0.1:7860/sdapi/v1/img2img"
        self.user_prompt = input("🎨 Describe the filter (e.g., 'cybernetic glowing eyes, tribal face paint'): ")

        # --- AI Prompt Configuration (Using the Green Screen Trick) ---
        # Refined prompt to encourage cleaner separation and distinct filter elements
        self.PROMPT = f"high quality, detailed, {self.user_prompt}, isolated elements, on a pure vibrant green background, digital art"
        self.NEGATIVE_PROMPT = "person, face, skin, hair, blurry, low quality, deformed, text, watermark, bad anatomy, integrated, attached to face" # Added 'integrated' and 'attached to face'
        self.AI_STEPS = 30 # Slightly increased steps for better quality
        self.AI_DENOISING = 0.65 # Slightly lower denoising, we want the structure to be generated well
        self.CFG_SCALE = 8 # Slightly higher CFG for more adherence to prompt
        self.SAMPLER = "DPM++ 2M Karras" # Often produces better results than Euler a
        self.WIDTH = 512 # Standard resolution for good detail
        self.HEIGHT = 512 # Standard resolution for good detail

        # --- Technical Setup ---
        self.face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        self.cap = cv2.VideoCapture(0)

        # --- State Variables ---
        self.latest_frame = None
        self.last_face_box = None
        self.stylized_image = None
        self.status_message = "Looking for a face..."
        self.is_running = True
        self.lock = threading.Lock()

    def _send_to_sd(self, face_img): # Renamed 'frame' to 'face_img' for clarity
        """Encodes and sends an image to the Stable Diffusion API."""
        self.status_message = "🧠 Sending to AI..."
        
        # Resize image for SD to consistent dimensions if not already
        # Stable Diffusion often works best with 512x512 or 768x768.
        # This prevents inconsistent output sizes from the API.
        face_img_resized = cv2.resize(face_img, (self.WIDTH, self.HEIGHT))
        
        _, buffer = cv2.imencode(".png", face_img_resized)
        b64_image = base64.b64encode(buffer).decode("utf-8")

        payload = {
            "init_images": [b64_image],
            "prompt": self.PROMPT,
            "negative_prompt": self.NEGATIVE_PROMPT,
            "steps": self.AI_STEPS,
            "denoising_strength": self.AI_DENOISING,
            "cfg_scale": self.CFG_SCALE,
            "sampler_name": self.SAMPLER, # Changed to sampler_name
            "width": self.WIDTH,
            "height": self.HEIGHT,
            "alwayson_scripts": {
                # Potentially useful for better face control, but requires ControlNet model setup
                # "ControlNet": {
                #     "args": [
                #         {
                #             "input_image": b64_image,
                #             "module": "mediapipe_face", # Requires MediaPipe Face ControlNet preprocessor
                #             "model": "control_v112p_sdxl_mediapipe_face [e82a2082]", # Replace with your actual model name
                #             "weight": 1.0,
                #             "resize_mode": "Scale to Fit (Inner Fit)",
                #             "control_mode": "Balanced",
                #             "pixel_perfect": True,
                #         }
                #     ]
                # }
            }
        }
        try:
            response = requests.post(self.API_URL, json=payload, timeout=120) # Increased timeout
            response.raise_for_status() # Raises an HTTPError for bad responses (4xx or 5xx)
            data = response.json()

            if "images" in data and data["images"]:
                img_data = base64.b64decode(data["images"][0])
                nparr = np.frombuffer(img_data, np.uint8)
                self.status_message = "✅ Filter ready!"
                
                # For debugging, save the raw SD output
                with open("sd_output_raw.png", "wb") as f:
                    f.write(img_data)
                
                return cv2.imdecode(nparr, cv2.IMREAD_COLOR) # Ensure it's read as color
        except requests.exceptions.RequestException as e:
            self.status_message = f"❌ API Error: Check connection/parameters. ({e})"
            print(f"[ERROR] Could not connect to API or request failed: {e}")
        except Exception as e:
            self.status_message = f"❌ Processing Error: {e}"
            print(f"[ERROR] Error processing Stable Diffusion response: {e}")
        return None

    def _apply_filter(self, background, filter_img, x, y, w, h):
        """
        Applies the filter by making its green background transparent using a more
        robust chroma key method, and then overlays it onto the detected face.
        """
        try:
            # Resize filter to match the face box size
            filter_resized = cv2.resize(filter_img, (w, h))

            # Convert to HSV for better green detection
            hsv = cv2.cvtColor(filter_resized, cv2.COLOR_BGR2HSV)

            # Define a wider range for green in HSV color space
            # These values are common for green screen
            lower_green_hsv = np.array([40, 50, 50])  # Hue, Saturation, Value
            upper_green_hsv = np.array([80, 255, 255])

            mask = cv2.inRange(hsv, lower_green_hsv, upper_green_hsv)
            mask_inv = cv2.bitwise_not(mask)

            # Apply morphological operations to clean up the mask
            # This helps remove noise and smooth edges
            kernel = np.ones((3,3), np.uint8)
            mask_inv = cv2.erode(mask_inv, kernel, iterations=1)
            mask_inv = cv2.dilate(mask_inv, kernel, iterations=1)
            
            # Ensure filter_resized has 3 channels for bitwise operations
            if len(filter_resized.shape) == 2: # Grayscale, convert to BGR
                filter_resized = cv2.cvtColor(filter_resized, cv2.COLOR_GRAY2BGR)
            elif filter_resized.shape[2] == 4: # RGBA, convert to BGR
                filter_resized = cv2.cvtColor(filter_resized, cv2.COLOR_BGRA2BGR)


            # Extract the foreground (filter elements) using the inverted mask
            filter_foreground = cv2.bitwise_and(filter_resized, filter_resized, mask=mask_inv)

            # Extract the background of the ROI (your face) where the filter will be applied
            roi = background[y:y+h, x:x+w]
            bg_for_filter = cv2.bitwise_and(roi, roi, mask=mask) # Use the original mask to get the background where filter should go

            # Combine the filtered foreground with the background of the face ROI
            combined = cv2.add(bg_for_filter, filter_foreground)

            # Place the combined image back into the main frame
            background[y:y+h, x:x+w] = combined
            return background
        except Exception as e:
            self.status_message = f"⚠️ Overlay error: {e}"
            print(f"[ERROR] Overlay error: {e}")
            return background

    def _background_processor(self):
        """The background task that communicates with the AI."""
        while self.is_running:
            face_to_process = None
            
            # Only process if a face was detected recently
            if self.last_face_box is not None:
                with self.lock:
                    if self.latest_frame is not None:
                        x, y, w, h = self.last_face_box
                        # Ensure we don't go out of bounds
                        x = max(0, x)
                        y = max(0, y)
                        w = min(w, self.latest_frame.shape[1] - x)
                        h = min(h, self.latest_frame.shape[0] - y)
                        
                        if w > 0 and h > 0: # Check if dimensions are valid
                            face_to_process = self.latest_frame[y:y+h, x:x+w]
            
            if face_to_process is not None and face_to_process.size > 0:
                result = self._send_to_sd(face_to_process)
                if result is not None:
                    with self.lock:
                        self.stylized_image = result
            
            # Wait a bit before requesting a new image
            time.sleep(5) # Reduced sleep for more responsiveness

    def run(self):
        """Starts the main application loop."""
        if not self.cap.isOpened():
            print("[ERROR] Cannot open webcam. Please ensure it's not in use.")
            return

        threading.Thread(target=self._background_processor, daemon=True).start()
        print("🎥 Webcam is active. Press 'q' to quit.")

        while True:
            ret, frame = self.cap.read()
            if not ret: 
                print("[INFO] Failed to grab frame. Exiting.")
                break

            with self.lock:
                self.latest_frame = frame.copy()

            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            faces = self.face_cascade.detectMultiScale(gray, 1.3, 5, minSize=(100, 100)) # Increased minSize for better detection

            current_face_box = None
            if len(faces) > 0:
                # Take the largest face if multiple are detected
                (x, y, w, h) = max(faces, key=lambda rect: rect[2] * rect[3]) 
                current_face_box = (x, y, w, h)
                self.last_face_box = current_face_box # Update last_face_box only when a face is found

                with self.lock:
                    if self.stylized_image is not None:
                        frame = self._apply_filter(frame, self.stylized_image, x, y, w, h)
            else:
                self.last_face_box = None # Clear last_face_box if no face is found
                self.status_message = "Looking for a face..."
            
            cv2.putText(frame, self.status_message, (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
            cv2.imshow("🎭 AI Face Filter", frame)

            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
        
        self.is_running = False
        self.cap.release()
        cv2.destroyAllWindows()

if __name__ == "__main__":
    styler = LiveAIFilter()
    styler.run()