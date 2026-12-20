from fastapi import FastAPI

app = FastAPI(title="Smart Classroom", version="0.1.0")


@app.get("/api/system/health")
def health() -> dict[str, str]:
    """Report API availability without implying that dependent services exist."""
    return {"status": "ok", "stage": "development scaffold"}
