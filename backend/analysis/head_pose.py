"""Face-landmark head-pose estimation for transient webcam frames."""
from __future__ import annotations

from dataclasses import asdict, dataclass
from threading import Lock

import cv2
import mediapipe as mp
import numpy as np


@dataclass(frozen=True)
class HeadPose:
    face_detected: bool
    yaw_degrees: float | None = None
    pitch_degrees: float | None = None
    roll_degrees: float | None = None

    def to_dict(self) -> dict[str, float | bool | None]:
        return asdict(self)


class HeadPoseEstimator:
    """Estimate coarse head angles using Face Mesh and OpenCV solvePnP.

    The angles are camera-relative. They are not a gaze estimate or a learning
    assessment. One FaceMesh instance is protected for serialized inference.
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

    def __init__(self) -> None:
        self._lock = Lock()
        self._mesh = mp.solutions.face_mesh.FaceMesh(
            static_image_mode=True,
            max_num_faces=1,
            refine_landmarks=False,
            min_detection_confidence=0.65,
        )

    def estimate(self, frame: np.ndarray) -> HeadPose:
        if frame is None or frame.ndim != 3 or frame.shape[2] != 3:
            raise ValueError("Expected a decoded color image.")
        height, width = frame.shape[:2]
        if min(height, width) < 64:
            raise ValueError("Image is too small for head-pose estimation.")
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        with self._lock:
            result = self._mesh.process(rgb)
        if not result.multi_face_landmarks:
            return HeadPose(face_detected=False)

        face = result.multi_face_landmarks[0].landmark
        image_points = np.array(
            [(face[index].x * width, face[index].y * height) for index in self.LANDMARK_IDS],
            dtype=np.float64,
        )
        focal_length = float(width)
        camera_matrix = np.array(
            [[focal_length, 0, width / 2], [0, focal_length, height / 2], [0, 0, 1]],
            dtype=np.float64,
        )
        success, rotation_vector, _translation = cv2.solvePnP(
            self.MODEL_POINTS,
            image_points,
            camera_matrix,
            np.zeros((4, 1), dtype=np.float64),
            flags=cv2.SOLVEPNP_ITERATIVE,
        )
        if not success:
            return HeadPose(face_detected=True)
        rotation_matrix, _ = cv2.Rodrigues(rotation_vector)
        _camera, _rot, _trans, _rot_x, _rot_y, _rot_z, euler = cv2.decomposeProjectionMatrix(
            np.hstack((rotation_matrix, np.zeros((3, 1), dtype=np.float64)))
        )
        angles = euler.flatten()
        return HeadPose(
            face_detected=True,
            yaw_degrees=round(float(angles[1]), 1),
            pitch_degrees=round(float(angles[0]), 1),
            roll_degrees=round(float(angles[2]), 1),
        )

    def close(self) -> None:
        self._mesh.close()
