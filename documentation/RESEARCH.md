# Dataset and model research notes

Research date: 2026-12-20.

## Candidates

- **ByteTrack:** FoundationVision repository advertises MIT license. Tracking code is a candidate; check dependency and model licenses separately before shipping. Source: https://github.com/FoundationVision/ByteTrack/blob/main/LICENSE
- **Ultralytics YOLO:** current license page states AGPL-3.0 or a commercial Enterprise license for proprietary commercial use; trained models are included in that guidance. This is a material product decision. Do not add Ultralytics as a production dependency unless the project accepts AGPL obligations or secures the appropriate license. Source: https://www.ultralytics.com/license
- **MediaPipe:** source implementation is Apache-2.0; verify the exact downloaded task model asset terms and model card separately. Source: https://github.com/google-ai-edge/mediapipe/blob/master/mediapipe/tasks/python/vision/face_landmarker.py
- **SCB classroom behavior dataset:** repository provides access links and states its contents are copyrighted/all rights reserved absent authorization. Treat as unavailable for redistribution/commercial validation until written permission and terms are established. Source: https://github.com/Whiffe/SCB-dataset
- **DAiSEE:** official project page describes 9,068 short videos from 112 users and affective-state labels. Obtain and review dataset terms before download/use; this is not necessarily fixed-camera CCTV. Source: https://people.iith.ac.in/vineethnb/resources/daisee/
- **Open Images:** annotations are CC BY 4.0; individual images have their own terms and must be checked. Useful for person detection pretraining/evaluation, not classroom video validation. Source: https://github.com/openimages/dataset/blob/main/READMEV2.md

No datasets or models have been downloaded. Dataset suitability, consent/ethics constraints, and licenses require per-asset review before use.
