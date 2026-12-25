# Project status

## Runnable features

- FastAPI serves the vanilla dashboard and transient local webcam analysis.
- MediaPipe Face Mesh supports up to eight faces per frame; OpenCV solvePnP estimates camera-relative head angles.
- Refined iris landmarks produce approximate left/center/right eye-direction buckets for each face.
- The dashboard displays separate face/head and initial-region rectangles and temporary browser-session IDs.
- Sustained head-region exit (default 2 sec) and repeated eye-direction reversals (default 5 sec, adjustable) display possible distraction cues.
- Camera snapshots are handled in memory and not stored.

## Checks

Dashboard/assets/health routes, no-face handling, malformed input, eye-direction bucket boundaries, Python compilation, and `pip check` pass. Live webcam iris-direction and multi-face tracking results have not been validated in this runtime.

## Limitations

Eye direction is approximated from iris position and can be wrong under head turns, occlusion, glasses, blur, low light, or small faces. The eye-sweep heuristic requires repeated left/right bucket reversals; it does not measure cognition or establish distraction. Face IDs use nearest-position matching and may swap. Head regions are camera-view zones, not calibrated teaching targets.
