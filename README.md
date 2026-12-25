# Smart Classroom Engagement Monitoring System

Early development build. The dashboard estimates camera-relative pose for up to eight visible faces using MediaPipe Face Mesh and OpenCV solvePnP. Refined iris landmarks provide a rough left/center/right eye-direction bucket.

## Run

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8001
```

Open http://127.0.0.1:8001/ and click **Start camera and analysis**. The browser sends small JPEG snapshots to the local FastAPI service. Frames and estimates are processed in memory and not saved.

The overlay draws a face/head box and separate initial region for each detected face. Leaving a region for the configured duration or repeated left-right eye-direction reversals for the configured **Eye sweep threshold** (default 5 seconds) raises a possible distraction cue. Eye direction is an approximate iris-position signal, not gaze ground truth. No automated result proves distraction or studying. Multi-face ID matching is a lightweight browser-session nearest-position heuristic, not a validated tracker.

## Checks

```powershell
.\.venv\Scripts\python.exe validation\scripts\check_app.py
.\.venv\Scripts\python.exe -m pip check
```

No person detector, robust tracker, gaze calibration, database, or validated engagement classification is implemented.
