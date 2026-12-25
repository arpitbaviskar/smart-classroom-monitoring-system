"""Smoke-test webcam or local video for visible person detections.

This is an engineering check using OpenCV's built-in HOG detector, not a validated
student detector or engagement model. No frames are saved.
"""
from __future__ import annotations

import argparse
import json
import time
from pathlib import Path

import cv2


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("source", help="'webcam' or path to a local video")
    parser.add_argument("--max-frames", type=int, default=300)
    parser.add_argument("--report", default="validation/reports/person_smoke.json")
    args = parser.parse_args()

    source: int | str = 0 if args.source.lower() == "webcam" else args.source
    capture = cv2.VideoCapture(source, cv2.CAP_DSHOW) if isinstance(source, int) else cv2.VideoCapture(source)
    result: dict[str, object] = {
        "source": args.source,
        "opencv_version": cv2.__version__,
        "capture_opened": capture.isOpened(),
        "frames_processed": 0,
        "frames_with_person": 0,
        "detections": 0,
        "max_people_in_frame": 0,
        "elapsed_seconds": 0.0,
        "fps": 0.0,
        "status": "capture_failed",
        "limitation": "HOG targets full-body pedestrians; Haar face counts indicate visible faces only and are not identity or engagement validation.",
    }
    if not capture.isOpened():
        capture.release()
        Path(args.report).parent.mkdir(parents=True, exist_ok=True)
        Path(args.report).write_text(json.dumps(result, indent=2), encoding="utf-8")
        print(json.dumps(result, indent=2))
        return 2

    hog = cv2.HOGDescriptor()
    hog.setSVMDetector(cv2.HOGDescriptor_getDefaultPeopleDetector())
    face_cascade = cv2.CascadeClassifier(
        str(Path(cv2.data.haarcascades) / "haarcascade_frontalface_default.xml")
    )
    if face_cascade.empty():
        raise RuntimeError("OpenCV frontal-face cascade could not be loaded.")
    result["frames_with_face"] = 0
    result["face_detections"] = 0
    start = time.perf_counter()
    try:
        for _ in range(args.max_frames):
            ok, frame = capture.read()
            if not ok:
                break
            frame = cv2.resize(frame, (0, 0), fx=0.5, fy=0.5)
            boxes, _weights = hog.detectMultiScale(frame, winStride=(8, 8), padding=(8, 8), scale=1.05)
            count = len(boxes)
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            faces = face_cascade.detectMultiScale(
                gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30)
            )
            result["frames_processed"] = int(result["frames_processed"]) + 1
            result["detections"] = int(result["detections"]) + count
            result["frames_with_person"] = int(result["frames_with_person"]) + int(count > 0)
            result["max_people_in_frame"] = max(int(result["max_people_in_frame"]), count)
            result["face_detections"] = int(result["face_detections"]) + len(faces)
            result["frames_with_face"] = int(result["frames_with_face"]) + int(len(faces) > 0)
    finally:
        capture.release()
    elapsed = time.perf_counter() - start
    result["elapsed_seconds"] = round(elapsed, 3)
    result["fps"] = round(int(result["frames_processed"]) / elapsed, 2) if elapsed else 0.0
    result["status"] = "completed" if int(result["frames_processed"]) > 0 else "no_frames"
    Path(args.report).parent.mkdir(parents=True, exist_ok=True)
    Path(args.report).write_text(json.dumps(result, indent=2), encoding="utf-8")
    print(json.dumps(result, indent=2))
    return 0 if result["status"] == "completed" else 2


if __name__ == "__main__":
    raise SystemExit(main())
