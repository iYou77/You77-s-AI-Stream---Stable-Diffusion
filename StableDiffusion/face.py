import cv2
import requests
import base64
import numpy as np
import threading
import time

class LiveAIMask:
    """
    Generates a full AI mask, processes its transparency, and overlays it on a live webcam.
    Includes debug steps to identify issues in generation or transparency.
    """
    def __init__(self):
        # --- Configuration ---
        self.API_URL = "http://127.0.0.1:7860/sdapi/v1/img2img"
        
        # --- User Input ---
        self.mask_prompt = input("🎭 Describe the full mask (e.g., 'Iron Man helmet, Spiderman mask, creepy clown mask, cyberpunk visor'): ")

        # --- Stable Diffusion Parameters for Mask Generation ---
        # Goal: Generate an isolated mask object on a pure green background.
        self.PROMPT = f"{self.mask_prompt}, **isolated mask**, **helmet**, **facial covering**, highly detailed, clean edges, pure vibrant green background, centered, floating, digital illustration, professional studio shot, object"
        self.NEGATIVE_PROMPT = "full body, person, character, suit, costume, clothes, armor, skin, hair, eyes (on face), nose (on face), mouth (on face), blurry, low quality, deformed, watermark, text, bad anatomy, shadows, gradient, texture, complex background, blurry edges, messy, multiple masks, duplicate, web (if not part of mask pattern), city, action, comic book panel, human face"
        
        self.AI_STEPS = 30 
        self.AI_DENOISING = 0.9 # Very high denoising to force SD to create a new object, ignoring webcam input heavily
        self.CFG_SCALE = 10 # Slightly higher CFG to make SD follow the prompt even more strictly
        self.SAMPLER = "DPM++ 2M Karras" 
        self.WIDTH = 512 
        self.HEIGHT = 512 

        # --- Mask Sizing and Positioning Parameters ---
        # Adjust these values to make the mask fit your face better!
        self.mask_scale_factor = 1.7    # <--- INCREASED FROM 1.3 to 1.7 for a bigger mask
                                        # Experiment with values from 0.8 to 2.0.
        self.mask_y_offset_ratio = -0.1 # Example: 0.0 = vertically centered, -0.1 = shifted up by 10% of face height
                                        # Experiment with -0.3 (more up) to 0.1 (more down) after changing scale.
        
        # --- Chroma Key (Green Screen) Parameters ---
        # **CRITICAL FOR REMOVING GREEN BACKGROUND AND FRINGE!**
        # You MUST TWEAK these values based on your 'debug_sd_raw_mask.png'.
        # Use an image editor's color picker (in HSV mode) to find the exact
        # HSV values of the green background Stable Diffusion generates.
        # Set a range that broadly covers that specific green.
        self.LOWER_GREEN_HSV = np.array([30, 60, 60])  # Hue, Saturation, Value (example starting point)
        self.UPPER_GREEN_HSV = np.array([90, 255, 255]) # Broader range to catch variations in green

        # --- Black Transparency Threshold ---
        # **CRITICAL for avoiding transparency in your actual mask!**
        # This makes very dark pixels transparent.
        # Reduce this value if your mask itself is becoming transparent (like in image_1ddb00.png).
        # Increase it slightly if you still see dark outlines/squares (but be careful!).
        self.apply_black_transparency = True 
        self.black_threshold = 5             # <--- DECREASED FROM 15 to 5 to make mask more solid
                                             # A very low value to preserve dark parts of your mask.
                                             # If your mask has pure black areas that should be transparent,
                                             # you might need to adjust this up very slowly.


        # --- OpenCV Setup ---
        self.face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        self.cap = cv2.VideoCapture(0)

        # --- State Variables ---
        self.latest_webcam_frame = None
        self.current_face_box = None
        self.processed_mask_alpha = None # Stores the mask image *after* transparency has been applied
        self.status_message = "Initializing..."
        self.is_running = True
        self.lock = threading.Lock()

        # --- One-time Mask Generation Flag ---
        self.mask_generated_once = False

    def _generate_mask_from_sd(self, reference_image):
        """
        Sends a request to Stable Diffusion to generate the mask.
        `reference_image` provides context for size/aspect ratio.
        """
        self.status_message = "🧠 Generating mask with AI..."
        
        # Resize reference image for SD consistency
        resized_ref_img = cv2.resize(reference_image, (self.WIDTH, self.HEIGHT))
        b64_ref_img = base64.b64encode(cv2.imencode(".png", resized_ref_img)[1]).decode("utf-8")

        payload = {
            "init_images": [b64_ref_img],
            "prompt": self.PROMPT,
            "negative_prompt": self.NEGATIVE_PROMPT,
            "steps": self.AI_STEPS,
            "denoising_strength": self.AI_DENOISING,
            "cfg_scale": self.CFG_SCALE,
            "sampler_name": self.SAMPLER,
            "width": self.WIDTH,
            "height": self.HEIGHT,
            "alwayson_scripts": {} # No ControlNet or other specific scripts for this basic generation
        }
        
        try:
            response = requests.post(self.API_URL, json=payload, timeout=180) # Increased timeout
            response.raise_for_status()
            data = response.json()

            if "images" in data and data["images"]:
                img_data = base64.b64decode(data["images"][0])
                nparr = np.frombuffer(img_data, np.uint8)
                raw_sd_output = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

                # --- DEBUG STEP 1: Save the raw image from Stable Diffusion ---
                cv2.imwrite("debug_sd_raw_mask.png", raw_sd_output)
                self.status_message = "✅ Raw mask generated (check debug_sd_raw_mask.png)"
                print("[INFO] Raw mask saved to debug_sd_raw_mask.png. Please check this file.")
                return raw_sd_output
            else:
                self.status_message = "❌ SD response missing image."
                print("[ERROR] Stable Diffusion API response did not contain 'images'.")
                return None
        except requests.exceptions.ConnectionError:
            self.status_message = "❌ API Error: Connection refused. Is SD WebUI running with --api?"
            print("[ERROR] Connection refused. Make sure Stable Diffusion WebUI is running with --api.")
        except requests.exceptions.Timeout:
            self.status_message = "❌ API Error: Request timed out. SD took too long."
            print("[ERROR] Stable Diffusion API request timed out. Try increasing timeout or simplifying prompt.")
        except requests.exceptions.RequestException as e:
            self.status_message = f"❌ API Error: {e}"
            print(f"[ERROR] Stable Diffusion API request failed: {e}")
            if hasattr(e, 'response') and e.response is not None:
                print(f"[DEBUG] Response status code: {e.response.status_code}")
                print(f"[DEBUG] Response content: {e.response.text[:500]}...")
        except Exception as e:
            self.status_message = f"❌ Processing Error: {e}"
            print(f"[ERROR] Error during SD generation: {e}")
        return None

    def _process_mask_for_transparency(self, raw_mask_img):
        """
        Applies chroma keying to the raw mask image to make its green background transparent.
        Also applies black transparency based on the black_threshold.
        Returns a 4-channel RGBA image (mask + alpha channel).
        """
        if raw_mask_img is None:
            return None

        self.status_message = "✨ Applying transparency to mask..."
        
        try:
            # Create an initial alpha channel, assuming everything is opaque (255)
            alpha_channel = np.full(raw_mask_img.shape[:2], 255, dtype=np.uint8)

            # 1. Green Screen Chroma Key
            hsv = cv2.cvtColor(raw_mask_img, cv2.COLOR_BGR2HSV)
            # Create a mask for the green pixels within the defined range (white for green, black for not green)
            mask_green_area = cv2.inRange(hsv, self.LOWER_GREEN_HSV, self.UPPER_GREEN_HSV)
            # Make green areas transparent (set alpha to 0)
            alpha_channel[mask_green_area > 0] = 0 

            # 2. Optional: Black Pixel Transparency
            if self.apply_black_transparency:
                # Convert original image to grayscale for brightness check
                gray = cv2.cvtColor(raw_mask_img, cv2.COLOR_BGR2GRAY)
                # Create a mask for dark pixels (intensity below the black_threshold)
                # Pixels with intensity <= black_threshold will be white in mask_black_area
                mask_black_area = cv2.inRange(gray, 0, self.black_threshold)
                # Make these dark areas transparent (set alpha to 0)
                alpha_channel[mask_black_area > 0] = 0


            # Apply morphological operations to clean up the alpha channel (reduce fringe/noise)
            # These help smooth the edges after transparency is applied.
            kernel = np.ones((3,3), np.uint8)
            alpha_channel = cv2.erode(alpha_channel, kernel, iterations=1) # Makes transparent areas slightly larger
            alpha_channel = cv2.dilate(alpha_channel, kernel, iterations=1) # Makes opaque areas slightly larger

            # Create a 4-channel (RGBA) image from the BGR mask and the refined alpha channel
            b, g, r = cv2.split(raw_mask_img)
            rgba = [b, g, r, alpha_channel] 
            processed_mask_rgba = cv2.merge(rgba)

            # --- DEBUG STEP 2: Save the mask after transparency processing ---
            cv2.imwrite("debug_mask_after_transparency.png", processed_mask_rgba)
            self.status_message = "✅ Mask processed (check debug_mask_after_transparency.png)"
            print("[INFO] Processed mask saved to debug_mask_after_transparency.png. Check for transparency.")
            return processed_mask_rgba
        except Exception as e:
            self.status_message = f"❌ Transparency error: {e}"
            print(f"[ERROR] Error applying transparency: {e}")
            return None

    def _overlay_mask_on_frame(self, background_frame, mask_rgba_img, x, y, w, h):
        """
        Overlays the 4-channel (RGBA) mask onto the background frame.
        """
        if mask_rgba_img is None:
            return background_frame

        try:
            # Calculate target size for the mask preserving its aspect ratio
            mask_original_height, mask_original_width, _ = mask_rgba_img.shape
            mask_aspect_ratio = mask_original_width / mask_original_height

            # Base the new mask width on the detected face width and scale factor
            new_mask_width = int(w * self.mask_scale_factor)
            new_mask_height = int(new_mask_width / mask_aspect_ratio) # Maintain mask's aspect ratio

            # Resize the RGBA mask
            mask_resized_rgba = cv2.resize(mask_rgba_img, (new_mask_width, new_mask_height))

            # Extract the BGR channels and the alpha channel from the resized mask
            mask_bgr = mask_resized_rgba[:, :, 0:3] 
            alpha_channel = mask_resized_rgba[:, :, 3]

            # Normalize alpha channel to 0-1 range and expand to 3 channels for multiplication
            alpha_normalized = alpha_channel.astype(np.float32) / 255.0
            alpha_3_channel = cv2.merge([alpha_normalized, alpha_normalized, alpha_normalized])

            # Calculate the top-left corner for placing the mask
            # Center horizontally relative to face:
            mask_x_on_frame = x + (w - new_mask_width) // 2 
            # Apply vertical offset:
            mask_y_on_frame = y + int(h * self.mask_y_offset_ratio)

            # Define the region on the background frame where the mask will be placed
            # Ensure coordinates are within frame bounds to prevent errors
            x1_bg = max(0, mask_x_on_frame)
            y1_bg = max(0, mask_y_on_frame)
            x2_bg = min(background_frame.shape[1], mask_x_on_frame + new_mask_width)
            y2_bg = min(background_frame.shape[0], mask_y_on_frame + new_mask_height)

            # Define the corresponding region on the mask (in case mask needs to be cropped by frame edges)
            # This ensures we only take parts of the mask that actually fit on the screen
            x1_mask_crop = max(0, -mask_x_on_frame)
            y1_mask_crop = max(0, -mask_y_on_frame)
            x2_mask_crop = x1_mask_crop + (x2_bg - x1_bg)
            y2_mask_crop = y1_mask_crop + (y2_bg - y1_bg)
            
            # Get the ROI (Region of Interest) from the background frame
            roi = background_frame[y1_bg:y2_bg, x1_bg:x2_bg]

            # Get the corresponding cropped part of the mask and alpha channel
            current_mask_bgr = mask_bgr[y1_mask_crop:y2_mask_crop, x1_mask_crop:x2_mask_crop]
            current_alpha_3_channel = alpha_3_channel[y1_mask_crop:y2_mask_crop, x1_mask_crop:x2_mask_crop]

            # Critical check: ensure all parts to be blended have identical shapes
            if not (roi.shape == current_mask_bgr.shape and roi.shape == current_alpha_3_channel.shape):
                print(f"[DEBUG] Overlay region shape mismatch. Skipping frame. ROI:{roi.shape}, MaskBGR:{current_mask_bgr.shape}, Alpha:{current_alpha_3_channel.shape}")
                return background_frame # Return original frame if shapes don't match, prevents crash

            # Convert mask BGR and ROI to float for correct blending calculations
            mask_bgr_float = current_mask_bgr.astype(np.float32)
            roi_float = roi.astype(np.float32)

            # Perform alpha blending: (foreground * alpha) + (background * (1 - alpha))
            foreground_blended = cv2.multiply(mask_bgr_float, current_alpha_3_channel)
            background_blended = cv2.multiply(roi_float, (1.0 - current_alpha_3_channel))
            
            # Combine them and convert back to uint8
            combined = cv2.add(foreground_blended, background_blended).astype(np.uint8)

            # Place the combined image back into the main frame
            background_frame[y1_bg:y2_bg, x1_bg:x2_bg] = combined
            return background_frame
        except Exception as e:
            self.status_message = f"⚠️ Overlay error: {e}"
            print(f"[ERROR] Error during mask overlay: {e}")
            return background_frame

    def _background_processor(self):
        """
        Handles mask generation and processing in a separate thread.
        Generates the mask once, then processes it.
        """
        # Ensure a webcam frame is available for context before starting SD generation
        while self.is_running and self.latest_webcam_frame is None:
            time.sleep(0.1) # Wait for the main thread to capture a frame

        if self.is_running and not self.mask_generated_once:
            with self.lock:
                # Use a dummy black image if no face detected yet, but we need something for SD init_images
                ref_img = self.latest_webcam_frame if self.latest_webcam_frame is not None else np.zeros((self.HEIGHT, self.WIDTH, 3), dtype=np.uint8)
            
            raw_mask = self._generate_mask_from_sd(ref_img)
            if raw_mask is not None:
                processed_mask = self._process_mask_for_transparency(raw_mask)
                if processed_mask is not None:
                    with self.lock:
                        self.processed_mask_alpha = processed_mask
                        self.mask_generated_once = True
            
            # Keep the thread alive, but don't re-generate mask unless explicitly told to.
            while self.is_running and self.mask_generated_once:
                 time.sleep(1) # Sleep to keep thread alive without busy-waiting


    def run(self):
        """Starts the main application loop, capturing webcam feed and displaying mask."""
        if not self.cap.isOpened():
            print("[ERROR] Cannot open webcam. Please ensure it's not in use by another application.")
            return

        threading.Thread(target=self._background_processor, daemon=True).start()
        print("🎥 Webcam is active. Press 'q' to quit.")
        print("[INFO] Waiting for mask generation. Please check debug_sd_raw_mask.png and debug_mask_after_transparency.png")

        while True:
            ret, frame = self.cap.read()
            if not ret: 
                print("[INFO] Failed to grab frame. Exiting.")
                break

            with self.lock:
                self.latest_webcam_frame = frame.copy()

            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            faces = self.face_cascade.detectMultiScale(gray, 1.3, 5, minSize=(150, 150)) # Min size for face detection

            if len(faces) > 0:
                (x, y, w, h) = max(faces, key=lambda rect: rect[2] * rect[3]) # Get the largest face
                self.current_face_box = (x, y, w, h)

                with self.lock:
                    if self.processed_mask_alpha is not None:
                        # Overlay the pre-processed (transparent) mask
                        frame = self._overlay_mask_on_frame(frame, self.processed_mask_alpha, x, y, w, h)
            else:
                self.current_face_box = None
                self.status_message = "Looking for a face..."
            
            cv2.putText(frame, self.status_message, (10, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
            cv2.imshow("🎭 AI Mask Overlay", frame)

            if cv2.waitKey(1) & 0xFF == ord('q'):
                break
        
        self.is_running = False
        self.cap.release()
        cv2.destroyAllWindows()

if __name__ == "__main__":
    mask_app = LiveAIMask()
    mask_app.run()