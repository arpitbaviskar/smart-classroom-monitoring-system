# Changelog

## Unreleased
- Added a camera-relative head-pose endpoint using MediaPipe face landmarks and OpenCV solvePnP.
- Added transient browser snapshot analysis and adjustable yaw/hold thresholds to the dashboard.
- Frames and pose readings are not persisted. The indicator is not a measure of studying or distraction.
- Added route, no-face, malformed-frame, syntax, and dependency checks.
# Changelog

## Unreleased
- Added per-face approximate left/center/right iris direction using refined Face Mesh landmarks.
- Added adjustable eye-sweep duration (default 5 seconds); repeated left/right reversals sustained through the threshold show a possible distraction cue.
- Eye movement remains an experimental visible-behavior indicator, not proof of distraction.
