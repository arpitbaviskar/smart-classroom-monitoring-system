# Smart Classroom Engagement Monitoring System

Early development build. The FastAPI dashboard estimates camera-relative head pose for up to eight visible faces per frame using MediaPipe Face Mesh and OpenCV solvePnP.

## Run

```powershell
.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8001
```

Open http://127.0.0.1:8001/ and click **Start camera and analysis**. The browser sends small JPEG snapshots to the FastAPI service on the same device. Frames and pose readings are processed in memory and not saved.

For each detected head, the dashboard draws a face/head bounding box and a separate dashed region anchored at that head's first detection. Temporary IDs are matched by nearest face position and reset when the camera stops. Leaving the initial region beyond the adjustable hold duration is labeled as a **possible distraction cue**. It is not proof of distraction; classroom direction and expected movement require calibration. The prototype is not validated for classroom use.

## Checks

```powershell
.\.venv\Scripts\python.exe validation\scripts\check_app.py
.\.venv\Scripts\python.exe -m pip check
```

No person detector, robust multi-object tracker, roster matching, gaze estimation, database, or engagement classification is implemented.
