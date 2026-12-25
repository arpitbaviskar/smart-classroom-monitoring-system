# Smart Classroom Engagement Monitoring System

Early development build. The current vertical slice serves a FastAPI dashboard and estimates camera-relative head pose from webcam snapshots using MediaPipe Face Mesh and OpenCV solvePnP.

## Run

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8001
```

Open http://127.0.0.1:8001/. Click **Start camera and analysis** and allow browser camera access. The browser sends small JPEG snapshots to the FastAPI service on the same device. The service analyzes each request in memory and does not save the image or pose result.

The dashboard labels camera-facing orientation and sustained head turns. The yaw and hold-duration thresholds are adjustable in the page. A camera-facing head is not proof of studying; a turned head is not proof of distraction. This is a single-face engineering prototype, not a validated classroom classifier.

## Checks

```powershell
.\.venv\Scripts\python.exe validation\scripts\check_app.py
.\.venv\Scripts\python.exe -m pip check
```

No person tracking, roster matching, emotion analysis, database, or engagement classification is implemented.
