from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

PROJECT_ROOT = Path(__file__).resolve().parents[1]
FRONTEND_ROOT = PROJECT_ROOT / "frontend"

app = FastAPI(
    title="Smart Classroom Monitoring System",
    version="0.1.0",
    description="Early development slice: service health and local webcam preview.",
)
app.mount("/static", StaticFiles(directory=FRONTEND_ROOT), name="static")


@app.get("/", include_in_schema=False)
def dashboard() -> FileResponse:
    """Serve the vanilla HTML dashboard."""
    return FileResponse(FRONTEND_ROOT / "index.html")


@app.get("/api/system/health")
def health() -> dict[str, object]:
    """Report backend availability and implemented capabilities."""
    return {
        "status": "ok",
        "service": "smart-classroom-api",
        "version": app.version,
        "capabilities": {
            "dashboard": True,
            "local_webcam_preview": True,
            "person_detection": False,
            "tracking": False,
            "engagement_analysis": False,
            "database": False,
            "websocket": False,
        },
    }


@app.get("/api/system/metrics")
def metrics() -> dict[str, object]:
    """Return explicit implementation status without simulated classroom values."""
    return {
        "status": "not_configured",
        "camera_count": None,
        "tracked_people": None,
        "engagement_summary": None,
        "detail": "Connect a validated vision pipeline and database before metrics are available.",
    }
