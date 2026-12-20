# Smart Classroom Engagement Monitoring System

## Project overview

A privacy conscious classroom analytics platform that reports aggregate and temporary pseudonymous observations. Outputs describe visible behavior only; they are not measures of learning, emotion, or academic performance.

## Initial environment

- Windows 10, PowerShell 7.7
- Python 3.10.11 on PATH; Python 3.13 also installed
- 12 logical CPU cores
- NVIDIA GeForce RTX 4050, 6 GB VRAM; NVIDIA driver 617.14
- Host memory query and camera enumeration were unavailable in this environment

Python 3.10 is the conservative initial target for computer vision library compatibility. GPU acceleration will be optional and must be verified after dependencies are installed. CPU fallback is required.

## Product boundaries

- No facial recognition or permanent biometric identity.
- Temporary tracking IDs only; roster association requires an authorized teacher workflow.
- No raw footage retention by default.
- Unknown/insufficient evidence is a first class output.
- Facial-expression estimates are optional experimental indicators and do not affect engagement scores.
- Looking away or inactivity alone does not establish disengagement.
- Do not use classifications as the sole basis for grading, discipline, or consequential decisions.

## Current status

Phase 0 environment inspection and initial architecture documentation are underway. No model, dataset, or product behavior has been validated yet. See [PROJECT_STATUS.md](PROJECT_STATUS.md) and [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md).
