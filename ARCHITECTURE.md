# Architecture

## Components

1. **Edge pipeline** — pluggable video source, person detector, multi-object tracker, optional face/behavior analyzers, temporal engagement engine, and event client. Camera reads run outside API request handling.
2. **Backend** — FastAPI API, authentication and role checks, service layer, SQLAlchemy persistence, Alembic migrations, report generation, and authenticated WebSocket broadcast.
3. **Storage** — PostgreSQL in deployment; SQLite may support local development where explicitly configured. Persist aggregated observations and state transitions, not every frame.
4. **Frontend** — static HTML, CSS, and vanilla JavaScript served by FastAPI; Fetch API, native WebSocket, Chart.js.

## Event flow

```text
Video source -> person detector -> temporary tracker -> optional behavior analyzers
 -> temporal engagement engine -> authenticated ingestion API -> database
 -> authorized WebSocket -> dashboard
```

## Event contract (initial)

An observation has camera and classroom identifiers, temporary track ID, UTC timestamp, optional head pose and gaze with confidence, optional expression indicator, behavior durations, engagement state/score/confidence, and data-quality flags. Inputs are validated; missing evidence remains missing. API schema will be versioned before implementation.

## Engagement

Use configurable weighted behavioral indicators with weights renormalized over available inputs. Apply a minimum evidence gate, temporal smoothing, and hysteresis. Facial expression is excluded. Thresholds are engineering defaults requiring validation; they are not educational measurements.

## Security and privacy

Secrets come from environment/configuration outside source control. Store camera credentials server-side encrypted where supported. Enforce role-based access, audit sensitive actions, retention limits, deletion, and classroom/camera disable controls. Do not persist raw video by default. Require institutional authorization and safeguards for minors.

## Deployment

No Docker or JavaScript build chain. Windows development and Linux server are targets. GPU inference is optional; selected model and acceleration must be checked for license, runtime, memory, and measured performance before claims. Jetson and Raspberry Pi configurations require separate compatibility and performance validation.
