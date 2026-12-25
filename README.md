# Smart Classroom Engagement Monitoring System

Early development build of a privacy-conscious classroom behavior analytics system. It currently provides a FastAPI health endpoint and a vanilla HTML/CSS/JavaScript dashboard with a browser-local webcam preview. It does not yet perform person tracking, engagement analysis, or persistence.

## Run

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Open http://127.0.0.1:8000/ in a browser. Click **Start camera preview** and allow the browser camera permission. Preview frames remain in the browser and are not uploaded.

## Check backend and dashboard routes

```powershell
.\.venv\Scripts\python.exe validation\scripts\check_app.py
```

For the separate OpenCV webcam smoke test:

```powershell
.\.venv\Scripts\python.exe validation\scripts\person_smoke.py webcam
```

This smoke script reports visible faces and full-body HOG detections separately. It is not a validated classroom detector.

See `PROJECT_STATUS.md` for verified scope and limitations. No production or accuracy claim is made.
