const apiStatus = document.querySelector("#apiStatus");
const apiDetail = document.querySelector("#apiDetail");
const apiPill = document.querySelector("#apiPill");
const sidebarDot = document.querySelector("#sidebarDot");
const sidebarStatus = document.querySelector("#sidebarStatus");
const visionStatus = document.querySelector("#visionStatus");
const video = document.querySelector("#cameraVideo");
const overlay = document.querySelector("#headOverlay");
const overlayContext = overlay.getContext("2d");
const empty = document.querySelector("#previewEmpty");
const error = document.querySelector("#cameraError");
const startButton = document.querySelector("#startCamera");
const stopButton = document.querySelector("#stopCamera");
const previewState = document.querySelector("#previewState");
const orientationLabel = document.querySelector("#orientationLabel");
const poseDetail = document.querySelector("#poseDetail");
const headList = document.querySelector("#headList");
const holdThresholdInput = document.querySelector("#holdThreshold");
const eyeSweepThresholdInput = document.querySelector("#eyeSweepThreshold");
const canvas = document.createElement("canvas");
let cameraStream = null;
let analysisTimer = null;
let analysisBusy = false;
let tracks = new Map();
let nextTrackId = 1;
let movementCount = 0;

async function checkBackend() {
  try {
    const response = await fetch("/api/system/health", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const health = await response.json();
    apiStatus.textContent = "Online";
    apiDetail.textContent = `API v${health.version} · multi-face endpoint ready`;
    apiPill.querySelector("span:last-child").textContent = "Backend online";
    apiPill.querySelector(".status-dot").classList.add("good");
    sidebarDot.classList.add("good");
    sidebarStatus.textContent = "API connected";
  } catch (failure) {
    apiStatus.textContent = "Unavailable";
    apiDetail.textContent = failure.message;
    apiPill.querySelector("span:last-child").textContent = "Backend unavailable";
    apiPill.querySelector(".status-dot").classList.add("bad");
    sidebarDot.classList.add("bad");
    sidebarStatus.textContent = "API unavailable";
  }
}

function centerOf(box) {
  return { x: box[0] + box[2] / 2, y: box[1] + box[3] / 2 };
}

function makeRegion(box) {
  const center = centerOf(box);
  const width = Math.min(1, Math.max(box[2] * 1.8, 0.12));
  const height = Math.min(1, Math.max(box[3] * 1.8, 0.16));
  return [Math.max(0, center.x - width / 2), Math.max(0, center.y - height / 2), width, height];
}

function assignTracks(faces) {
  const now = Date.now();
  for (const [id, track] of tracks) if (now - track.lastSeen > 3000) tracks.delete(id);
  const candidates = [];
  faces.forEach((face, faceIndex) => {
    const center = centerOf(face.bbox);
    for (const [id, track] of tracks) {
      const oldCenter = centerOf(track.bbox);
      const distance = Math.hypot(center.x - oldCenter.x, center.y - oldCenter.y);
      if (distance < 0.24) candidates.push({ faceIndex, id, distance });
    }
  });
  candidates.sort((a, b) => a.distance - b.distance);
  const assignedFaces = new Set();
  const assignedIds = new Set();
  const match = new Map();
  for (const candidate of candidates) {
    if (assignedFaces.has(candidate.faceIndex) || assignedIds.has(candidate.id)) continue;
    assignedFaces.add(candidate.faceIndex);
    assignedIds.add(candidate.id);
    match.set(candidate.faceIndex, candidate.id);
  }
  return faces.map((face, faceIndex) => {
    let id = match.get(faceIndex);
    if (id === undefined) {
      id = nextTrackId++;
      tracks.set(id, { bbox: face.bbox, region: makeRegion(face.bbox), lastSeen: now, outsideSince: null, lastGazeSide: null, sweepStarted: null, lastSweepAt: null, sweepCount: 0 });
    }
    const track = tracks.get(id);
    track.bbox = face.bbox;
    track.lastSeen = now;
    const center = centerOf(face.bbox);
    const region = track.region;
    const outside = center.x < region[0] || center.x > region[0] + region[2]
      || center.y < region[1] || center.y > region[1] + region[3];
    if (outside) {
      if (track.outsideSince === null) track.outsideSince = now;
    } else {
      track.outsideSince = null;
    }
    const holdMs = Math.min(10, Math.max(1, Number(holdThresholdInput.value) || 2)) * 1000;
    const heldOutside = outside && now - track.outsideSince >= holdMs;
    const gazeSide = face.gaze_direction === "left" || face.gaze_direction === "right" ? face.gaze_direction : null;
    if (gazeSide && track.lastGazeSide && gazeSide !== track.lastGazeSide) {
      if (track.lastSweepAt === null || now - track.lastSweepAt > 1600) {
        track.sweepStarted = now;
        track.sweepCount = 0;
      }
      if (track.sweepStarted === null) track.sweepStarted = now;
      track.sweepCount += 1;
      track.lastSweepAt = now;
    }
    if (gazeSide) track.lastGazeSide = gazeSide;
    if (track.lastSweepAt !== null && now - track.lastSweepAt > 1600) {
      track.sweepStarted = null;
      track.lastSweepAt = null;
      track.sweepCount = 0;
    }
    const sweepSeconds = track.sweepStarted === null ? 0 : (now - track.sweepStarted) / 1000;
    const eyeSweepThreshold = Math.min(20, Math.max(2, Number(eyeSweepThresholdInput.value) || 5));
    const repeatedEyeSweep = track.sweepCount >= 3
      && sweepSeconds >= eyeSweepThreshold
      && now - track.lastSweepAt <= 1600;
    return {
      ...face,
      id,
      region,
      outside,
      heldOutside,
      outsideFor: outside ? (now - track.outsideSince) / 1000 : 0,
      repeatedEyeSweep,
      sweepSeconds,
    };
  });
}

function drawFaces(faces, width, height) {
  overlay.width = width;
  overlay.height = height;
  overlayContext.clearRect(0, 0, width, height);
  overlayContext.font = `${Math.max(12, width / 32)}px system-ui`;
  overlayContext.lineWidth = Math.max(2, width / 240);
  for (const face of faces) {
    const [x, y, boxWidth, boxHeight] = face.bbox.map((value, index) => value * (index % 2 === 0 ? width : height));
    const [zx, zy, zw, zh] = face.region;
    const zoneX = zx * width;
    const zoneY = zy * height;
    const zoneWidth = zw * width;
    const zoneHeight = zh * height;
    const color = face.heldOutside || face.repeatedEyeSweep ? "#f06b5f" : face.outside ? "#f2b84b" : "#47d7a0";
    overlayContext.setLineDash([8, 5]);
    overlayContext.strokeStyle = "#79a7ff";
    overlayContext.strokeRect(zoneX, zoneY, zoneWidth, zoneHeight);
    overlayContext.setLineDash([]);
    overlayContext.strokeStyle = color;
    overlayContext.strokeRect(x, y, boxWidth, boxHeight);
    const text = face.repeatedEyeSweep
      ? `Head ${face.id}: eye sweeps`
      : face.heldOutside ? `Head ${face.id}: outside` : `Head ${face.id}`;
    overlayContext.fillStyle = color;
    overlayContext.fillText(text, x, Math.max(14, y - 5));
  }
}

function updateFaceList(faces) {
  headList.replaceChildren();
  for (const face of faces) {
    const item = document.createElement("li");
    let state = "within region";
    if (face.repeatedEyeSweep) state = `possible distraction cue · repeated left/right eye sweeps ${face.sweepSeconds.toFixed(1)} sec`;
    else if (face.heldOutside) state = `possible distraction cue · outside ${face.outsideFor.toFixed(1)} sec`;
    else if (face.outside) state = `outside region · checking ${face.outsideFor.toFixed(1)} sec`;
    const yaw = face.yaw_degrees === null ? "pose unavailable" : `yaw ${face.yaw_degrees.toFixed(1)}°`;
    const gaze = face.gaze_direction === "unknown" ? "eye direction unavailable" : `eyes ${face.gaze_direction}`;
    item.textContent = `Head ${face.id} · ${state} · ${gaze} · ${yaw}`;
    headList.append(item);
  }
}

async function analyzeFrame() {
  if (!cameraStream || analysisBusy || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
  analysisBusy = true;
  try {
    const width = 480;
    const height = Math.max(240, Math.round(width * video.videoHeight / video.videoWidth));
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d", { alpha: false }).drawImage(video, 0, 0, width, height);
    const response = await fetch("/api/vision/head-pose", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ frame_base64: canvas.toDataURL("image/jpeg", 0.7) }),
    });
    if (!response.ok) throw new Error(`Analysis service returned HTTP ${response.status}`);
    const result = await response.json();
    const faces = assignTracks(result.faces || []);
    drawFaces(faces, width, height);
    updateFaceList(faces);
    visionStatus.textContent = faces.length ? `${faces.length} head${faces.length === 1 ? "" : "s"} detected` : "No visible heads";
    orientationLabel.textContent = faces.length ? `${faces.length} head${faces.length === 1 ? "" : "s"} in view` : "Insufficient evidence";
    const outsideCount = faces.filter((face) => face.heldOutside).length;
    const eyeSweepCount = faces.filter((face) => face.repeatedEyeSweep).length;
    const pendingCount = faces.filter((face) => face.outside && !face.heldOutside).length;
    poseDetail.textContent = eyeSweepCount
      ? `${eyeSweepCount} head${eyeSweepCount === 1 ? " has" : "s have"} repeated left/right eye sweeps beyond the selected threshold. Possible cue only.`
      : outsideCount
      ? `${outsideCount} head${outsideCount === 1 ? " is" : "s are"} outside the initial region. This is only a possible distraction cue.`
      : pendingCount
        ? `${pendingCount} head${pendingCount === 1 ? " is" : "s are"} outside region; waiting for the configured duration.`
        : faces.length ? "Heads are within their initial regions. This does not confirm studying." : "Move into view; no face landmarks were found.";
  } catch (failure) {
    visionStatus.textContent = "Analysis unavailable";
    orientationLabel.textContent = "Insufficient evidence";
    poseDetail.textContent = failure.message;
  } finally {
    analysisBusy = false;
  }
}

async function startCamera() {
  error.textContent = "";
  if (!navigator.mediaDevices?.getUserMedia) {
    error.textContent = "Camera preview requires HTTPS or localhost and browser camera support.";
    return;
  }
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
    video.srcObject = cameraStream;
    await video.play();
    video.classList.add("on");
    empty.hidden = true;
    previewState.textContent = "Camera and analysis active";
    startButton.disabled = true;
    stopButton.disabled = false;
    analysisTimer = window.setInterval(analyzeFrame, 700);
    analyzeFrame();
  } catch (failure) {
    stopCamera();
    error.textContent = failure.name === "NotAllowedError"
      ? "Camera permission was denied. Allow camera access for localhost and retry."
      : `Could not start camera: ${failure.message}`;
  }
}

function stopCamera() {
  if (analysisTimer !== null) window.clearInterval(analysisTimer);
  analysisTimer = null;
  cameraStream?.getTracks().forEach((track) => track.stop());
  cameraStream = null;
  video.srcObject = null;
  video.classList.remove("on");
  overlayContext.clearRect(0, 0, overlay.width, overlay.height);
  empty.hidden = false;
  previewState.textContent = "Camera stopped";
  startButton.disabled = false;
  stopButton.disabled = true;
  visionStatus.textContent = "Waiting for camera";
  orientationLabel.textContent = "Insufficient evidence";
  poseDetail.textContent = "Waiting for visible faces";
  headList.replaceChildren();
  tracks.clear();
}

startButton.addEventListener("click", startCamera);
stopButton.addEventListener("click", stopCamera);
window.addEventListener("pagehide", stopCamera);
checkBackend();



