# Project status

## Phase 0 — Research and technical planning

**Status:** Complete for local planning and host inventory. Dataset/model research has initial findings; detailed asset permission validation remains pending.

### Findings
- Windows 10, PowerShell 7.7.
- Python 3.10.11 on PATH; Python 3.13 installed.
- 12 logical CPUs.
- NVIDIA RTX 4050, 6 GB VRAM; driver 617.14.
- CIM host memory query was denied. Camera enumeration returned no accessible results.
- Earlier GitHub clone attempt failed DNS resolution; model and dataset findings were subsequently researched via web search.
- Research found ByteTrack source marked MIT, Ultralytics YOLO marked AGPL-3.0 with a separate commercial license path, SCB repository content marked all rights reserved absent authorization, and DAiSEE/Open Images candidates needing per-use review. See `documentation/RESEARCH.md`.

### Files created
- `PROJECT_OVERVIEW.md`
- `ARCHITECTURE.md`
- `TECHNICAL_DECISIONS.md`
- `DEVELOPMENT_ROADMAP.md`

### Tests
Initial app syntax check passed. No model validation is claimed.

### Next
Proceed with the computer vision foundation after confirming environment and API scaffold.

## Phase 1 — Development environment

**Status:** Environment installed and core imports verified.

Created pinned dependency list, PowerShell setup/start/stop scripts, environment template, configs, ignore rules, FastAPI health entry point, and a syntax check. `.venv` uses Python 3.10.11. `pip check` reports no broken requirements; imports of FastAPI, OpenCV, NumPy, MediaPipe, and SQLAlchemy passed. Dependency installation succeeded after network access became available to the user’s host. API behavior check is now in progress.

**Known limitations:** CUDA inference has not been configured or validated. No camera/model pipeline is implemented yet.

## Current runnable slice

FastAPI now serves a vanilla HTML/CSS/JS dashboard at `/`. The UI checks `/api/system/health` and offers an in-browser webcam preview that does not send video to the backend. `/api/system/metrics` explicitly reports `not_configured`; it does not show simulated classroom counts.

Checks run with `validation/scripts/check_app.py`: dashboard, CSS, JS, health, and metrics routes all returned 200 with expected content types. API capability assertions passed. Python compile and `pip check` passed. Uvicorn reported successful startup. The CUA browser could not reach loopback from its isolated runtime, so visual browser rendering and in-page webcam permissions were not verified here. The previously reported user webcam run showed camera capture and 292 face-positive frames out of 300 using the local smoke tool.

## Camera and sample-video smoke test

**Status:** Runner added; user-confirmed webcam capture worked in their local run; sample video not downloaded or processed.

The user's local run opened the webcam and processed 300 frames, with face detection in 292 frames; OpenCV HOG full-body detections remained 0. This only confirms capture and face visibility in a close webcam view, not student detection or engagement accuracy. A Pexels classroom clip candidate and license link are documented in `validation/videos/README.md`; the clip is not present locally. The smoke runner saves aggregate JSON metrics only.
