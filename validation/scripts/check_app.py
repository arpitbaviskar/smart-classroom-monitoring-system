from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)
checks = {
    "/": "text/html",
    "/static/css/main.css": "text/css",
    "/static/js/app.js": "javascript",
    "/api/system/health": "application/json",
    "/api/system/metrics": "application/json",
}
for path, expected_type in checks.items():
    response = client.get(path)
    content_type = response.headers.get("content-type", "")
    print(path, response.status_code, content_type, len(response.content))
    assert response.status_code == 200
    assert expected_type in content_type

health = client.get("/api/system/health").json()
assert health["capabilities"]["local_webcam_preview"] is True
assert health["capabilities"]["person_detection"] is False
metrics = client.get("/api/system/metrics").json()
assert metrics["status"] == "not_configured"
print("All app route checks passed")
