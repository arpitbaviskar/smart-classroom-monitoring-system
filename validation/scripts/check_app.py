import base64
import io
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
import cv2
import numpy as np
from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)
for path, expected_type in {
    "/": "text/html",
    "/static/css/main.css": "text/css",
    "/static/js/app.js": "javascript",
    "/api/system/health": "application/json",
}.items():
    response = client.get(path)
    assert response.status_code == 200, (path, response.status_code)
    assert expected_type in response.headers.get("content-type", "")
    print("PASS", path, response.status_code)

image = np.zeros((240, 320, 3), dtype=np.uint8)
encoded_ok, image_buffer = cv2.imencode(".jpg", image)
assert encoded_ok
payload = {"frame_base64": base64.b64encode(image_buffer.tobytes()).decode("ascii")}
response = client.post("/api/vision/head-pose", json=payload)
print("PASS no-face handling", response.status_code, response.json())
assert response.status_code == 200 and response.json()["face_detected"] is False
assert client.post("/api/vision/head-pose", json={"frame_base64": "not-base64"}).status_code == 400
print("All dashboard and head-pose endpoint checks passed")
