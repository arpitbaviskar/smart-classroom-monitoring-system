# Project status

## Environment

- Windows PowerShell workspace with Python 3.10.11 virtual environment at `.venv`.
- Installed pinned requirements; `pip check` is clean.

## Runnable features

- FastAPI serves a vanilla HTML/CSS/JavaScript dashboard.
- Health endpoint: `/api/system/health`.
- Browser camera preview and local-only snapshot submission to `/api/vision/head-pose`.
- Camera-relative yaw, pitch, and roll estimated from MediaPipe face landmarks plus OpenCV solvePnP.
- Dashboard shows forward orientation or a sustained head turn, with adjustable yaw and hold duration.
- No frames or pose readings are persisted.

## Verification performed

`validation/scripts/check_app.py` passed dashboard, CSS, JavaScript, health, no-face, and malformed-frame checks. Python compilation and `pip check` passed. A live positive-pose result from the user's webcam has not yet been verified against the new endpoint; browser use is needed after restarting the app.

## Limitations

- This is a single-face prototype. No person detection/tracking or multi-student support.
- Head orientation is camera-relative. Classroom board direction requires calibration.
- Forward orientation is not evidence of studying; a head turn is not evidence of distraction.
- No gaze, eye-stillness, daydreaming, emotion, sleep, database, or engagement scoring feature.
- No accuracy or commercial-readiness claim.

## Next check

Restart Uvicorn on an available local port, open the dashboard, allow webcam access, and test facing forward, turning left/right, and returning forward. Record observed angle stability and false changes before tuning thresholds.
