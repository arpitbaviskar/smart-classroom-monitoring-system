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

## Camera and sample-video smoke test

**Status:** Runner added; webcam capture failed in this workspace; sample video not downloaded or processed.

OpenCV 4.11.0 tried DirectShow, Media Foundation, and automatic capture at index 0; none could open a camera. The smoke runner recorded `capture_failed`, 0 frames, 0 detections. A Pexels classroom clip candidate and license link are documented in `validation/videos/README.md`; the clip is not present locally. Added an OpenCV HOG smoke runner that saves only aggregate JSON metrics and no video frames. No student/person detection validation result is claimed.
