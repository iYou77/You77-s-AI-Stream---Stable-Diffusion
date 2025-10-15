import cv2
import cv2.data
import requests
import base64
import numpy as np
import threading
import time 

class LiveAiCam:
    def __init__(self):
        self.API_URL = "http://127.0.0.1:7860/sdapi/v1/img2img"
        self.cam = cv2.VideoCapture(0)
        def test_camera(self.cam):
            if not self.cam.isOpened():
                print("Error: Could not open camera.")
                return False
        self.face_detector = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        