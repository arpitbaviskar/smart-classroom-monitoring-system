# Technical decisions

- Python 3.10 is the initial development target because the host has it installed and it is a conservative compatibility baseline for computer vision packages. Recheck dependency support before pinning.
- FastAPI, SQLAlchemy, PostgreSQL, and Alembic are the planned backend stack.
- HTML/CSS/vanilla JS, Fetch, WebSocket, and Chart.js are the only planned frontend technologies; no npm/build step.
- Detection and tracking are separate interfaces. YOLO and ByteTrack are candidates, pending current license/runtime review and actual validation.
- MediaPipe landmarks and OpenCV solvePnP are candidates for head pose; gaze remains approximate and confidence-qualified.
- Emotion analysis is optional, experimental, and excluded from engagement scoring.
- Unknown/insufficient evidence is preferred to fabricated certainty.
- Host GPU: RTX 4050, 6 GB VRAM. Use lightweight model settings and CPU fallback; do not state throughput before benchmarking.
- External GitHub access previously failed DNS resolution in this environment. Do not claim external research, downloads, or validation until access succeeds.
