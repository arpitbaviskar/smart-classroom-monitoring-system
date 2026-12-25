"""Multi-face landmarks, head pose, and approximate horizontal iris position."""
from __future__ import annotations

from dataclasses import asdict, dataclass
from threading import Lock

import cv2
import mediapipe as mp
import numpy as np


def gaze_direction_from_ratio(ratio: float | None) -> str:
    """Bucket normalized iris position; this remains a rough gaze proxy."""
    if ratio is None:
        return "unknown"
    if ratio < 0.38:
        return "left"
    if ratio > 0.62:
        return "right"
    return "center"


@dataclass(frozen=True)
class HeadPose:
    bbox: tuple[float, float, float, float]
    yaw_degrees: float | None = None
    pitch_degrees: float | None = None
    roll_degrees: float | None = None
    gaze_horizontal: float | None = None
    gaze_direction: str = "unknown"

    def to_dict(self) -> dict[str, object]:
        return asdict(self)


class HeadPoseEstimator:
    """Estimate normalized face boxes, head angles, and coarse iris direction.

    Camera-relative estimates are not gaze ground truth or measures of learning.
    Frames are processed serially and not retained.
    """

    LANDMARK_IDS = (1, 152, 33, 263, 61, 291)
    MODEL_POINTS = np.array(
        [
            (0.0, 0.0, 0.0),
            (0.0, -63.6, -12.5),
            (-43.3, 32.7, -26.0),
            (43.3, 32.7, -26.0),
            (-28.9, -28.9, -24.1),
            (28.9, -28.9, -24.1),
        ],
        dtype=np.float64,
    )

    def __init__(self, max_faces: int = 8) -> None:
        self._lock = Lock()
        self._mesh = mp.solutions.face_mesh.FaceMesh(
            static_image_mode=True,
            max_num_faces=max_faces,
            refine_landmarks=True,
            min_detection_confidence=0.65,
        )

    @staticmethod
    def _horizontal_gaze(points: np.ndarray) -> float | None:
        if len(points) < 478:
            return None
        eye_data = ((33, 133, 468, 473), (362, 263, 473, 478))
        ratios = []
        for corner_a, corner_b, iris_start, iris_end in eye_data:
            x_a, x_b = points[corner_a, 0], points[corner_b, 0]
            eye_width = abs(x_b - x_a)
            if eye_width < 1e-5:
                continue
            iris_x = float(points[iris_start:iris_end, 0].mean())
            ratios.append(float(np.clip((iris_x - min(x_a, x_b)) / eye_width, 0, 1)))
        if not ratios:
            return None
        return round(float(np.mean(ratios)), 3)

    def estimate_all(self, frame: np.ndarray) -> list[HeadPose]:
        if frame is None or frame.ndim != 3 or frame.shape[2] != 3:
            raise ValueError("Expected a decoded color image.")
        height, width = frame.shape[:2]
        if min(height, width) < 64:
            raise ValueError("Image is too small for head-pose estimation.")
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        with self._lock:
            result = self._mesh.process(rgb)
        if not result.multi_face_landmarks:
            return []

        estimates = []
        focal_length = float(width)
        camera_matrix = np.array(
            [[focal_length, 0, width / 2], [0, focal_length, height / 2], [0, 0, 1]],
            dtype=np.float64,
        )
        for face in result.multi_face_landmarks:
            points = np.array([(point.x * width, point.y * height) for point in face.landmark], dtype=np.float64)
            left = float(np.clip(points[:, 0].min() / width, 0, 1))
            top = float(np.clip(points[:, 1].min() / height, 0, 1))
            right = float(np.clip(points[:, 0].max() / width, 0, 1))
            bottom = float(np.clip(points[:, 1].max() / height, 0, 1))
            success, rotation_vector, _translation = cv2.solvePnP(
                self.MODEL_POINTS,
                points[list(self.LANDMARK_IDS)],
                camera_matrix,
                np.zeros((4, 1), dtype=np.float64),
                flags=cv2.SOLVEPNP_ITERATIVE,
            )
            yaw = pitch = roll = None
            if success:
                rotation_matrix, _ = cv2.Rodrigues(rotation_vector)
                _camera, _rot, _trans, _rot_x, _rot_y, _rot_z, euler = cv2.decomposeProjectionMatrix(
                    np.hstack((rotation_matrix, np.zeros((3, 1), dtype=np.float64)))
                )
                angles = euler.flatten()
                pitch, yaw, roll = (round(float(angles[0]), 1), round(float(angles[1]), 1), round(float(angles[2]), 1))
            gaze = self._horizontal_gaze(points)
            estimates.append(
                HeadPose((left, top, right - left, bottom - top), yaw, pitch, roll, gaze, gaze_direction_from_ratio(gaze))
            )
        return estimates

    def close(self) -> None:
        self._mesh.close()
