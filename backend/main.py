"""FastAPI dashboard with local, transient head-orientation analysis."""
from __future__ import annotations

import base64
import binascii
from pathlib import Path
from threading import Lock

import cv2
import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from backend.analysis.head_pose import HeadPoseEstimator

PROJECT_ROOT = Path(__file__).resolve().parents[1]
FRONTEND_ROOT = PROJECT_ROOT / "frontend"
MAX_FRAME_BYTES = 1_000_000
_estimator: HeadPoseEstimator | None = None
_estimator_lock = Lock()

app = FastAPI(
    title="Smart Classroom Monitoring System",
    version="0.4.0",
    description="Local webcam head-orientation cue; not a measure of learning.",
)
app.mount("/static", StaticFiles(directory=FRONTEND_ROOT), name="static")


class FrameRequest(BaseModel):
    frame_base64: str = Field(min_length=1, max_length=1_500_000)


def get_estimator() -> HeadPoseEstimator:
    global _estimator
    with _estimator_lock:
        if _estimator is None:
            _estimator = HeadPoseEstimator()
        return _estimator


@app.get("/", include_in_schema=False)
def dashboard() -> FileResponse:
    return FileResponse(FRONTEND_ROOT / "index.html")


@app.get("/api/system/health")
def health() -> dict[str, object]:
    return {
        "status": "ok",
        "service": "smart-classroom-api",
        "version": app.version,
        "capabilities": {
            "dashboard": True,
            "local_webcam_preview": True,
            "camera_relative_head_pose": True,
            "multiple_face_landmarks": True,
            "approximate_horizontal_eye_direction": True,
            "person_detection": False,
            "tracking": False,
            "engagement_analysis": False,
            "database": False,
            "websocket": False,
        },
    }


@app.get("/api/system/metrics")
def metrics() -> dict[str, object]:
    return {
        "status": "not_configured",
        "camera_count": None,
        "tracked_people": None,
        "engagement_summary": None,
        "detail": "Only transient, camera-relative head pose is currently available.",
    }


@app.post("/api/vision/head-pose")
def head_pose(payload: FrameRequest) -> dict[str, object]:
    """Estimate camera-relative head pose; discard frame after response."""
    encoded = payload.frame_base64.partition(",")[2] or payload.frame_base64
    try:
        image_bytes = base64.b64decode(encoded, validate=True)
    except (binascii.Error, ValueError) as exc:
        raise HTTPException(status_code=400, detail="Frame must be valid base64 image data.") from exc
    if not image_bytes or len(image_bytes) > MAX_FRAME_BYTES:
        raise HTTPException(status_code=413, detail="Frame is empty or exceeds the 1 MB limit.")
    frame = cv2.imdecode(np.frombuffer(image_bytes, dtype=np.uint8), cv2.IMREAD_COLOR)
    if frame is None:
        raise HTTPException(status_code=400, detail="Frame is not a supported image.")
    try:
        estimates = get_estimator().estimate_all(frame)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return {"faces": [estimate.to_dict() for estimate in estimates]}





