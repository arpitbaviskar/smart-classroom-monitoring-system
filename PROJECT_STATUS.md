# Project status

## Environment

Python 3.10.11 virtual environment is installed. `pip check` is clean.

## Runnable features

- FastAPI serves the vanilla dashboard.
- The browser can preview its webcam and send transient JPEG snapshots to `/api/vision/head-pose` on the same device.
- MediaPipe Face Mesh returns multiple face landmark sets (configured maximum 8); OpenCV solvePnP estimates camera-relative yaw, pitch, and roll for each.
- The overlay draws each detected face/head box plus a separate dashed initial region. Browser-session temporary IDs match nearby detections; IDs and regions reset when the camera stops.
- If a face center stays outside its initial region for the adjustable hold duration, the UI displays a possible distraction cue.
- No frames or pose observations are persisted.

## Verification

Dashboard, static assets, health, no-face response, malformed image input, Python compilation, and dependency integrity checks pass. Positive multi-face tracking and live region-exit behavior still need browser testing after restarting Uvicorn.

## Limitations

- Face tracking uses nearest-position matching, not a validated multi-object tracker. Temporary IDs can switch during crossings or long occlusions.
- The face landmark bounding box approximates the visible face/head; it does not detect a full person.
- Regions are anchored to the first observed position, not to a calibrated teaching board.
- Leaving a region is not proof of distraction; remaining inside is not proof of studying.
- No gaze, daydreaming, emotion, sleep, database, or engagement score.
- No accuracy or commercial-readiness claim.

## Next check

Restart Uvicorn on port 8001, test one and multiple visible faces, and move each head beyond its dashed region. Check IDs and region status through return-to-region, crossing, and occlusion cases.
