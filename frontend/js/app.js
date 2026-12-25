const apiStatus = document.querySelector("#apiStatus");
const apiDetail = document.querySelector("#apiDetail");
const apiPill = document.querySelector("#apiPill");
const sidebarDot = document.querySelector("#sidebarDot");
const sidebarStatus = document.querySelector("#sidebarStatus");
const visionStatus = document.querySelector("#visionStatus");
const video = document.querySelector("#cameraVideo");
const empty = document.querySelector("#previewEmpty");
const error = document.querySelector("#cameraError");
const startButton = document.querySelector("#startCamera");
const stopButton = document.querySelector("#stopCamera");
const previewState = document.querySelector("#previewState");
const orientationLabel = document.querySelector("#orientationLabel");
const poseDetail = document.querySelector("#poseDetail");
const yawValue = document.querySelector("#yawValue");
const pitchValue = document.querySelector("#pitchValue");
const yawThresholdInput = document.querySelector("#yawThreshold");
const holdThresholdInput = document.querySelector("#holdThreshold");
const canvas = document.createElement("canvas");
let cameraStream = null;
let analysisTimer = null;
let analysisBusy = false;
let turnedSince = null;
let lastYaw = null;
let movementCount = 0;

async function checkBackend() {
  try {
    const response = await fetch("/api/system/health", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const health = await response.json();
    apiStatus.textContent = "Online";
    apiDetail.textContent = `API v${health.version} · head-pose endpoint ready`;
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

async function analyzeFrame() {
  if (!cameraStream || analysisBusy || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
  analysisBusy = true;
  try {
    const width = 320;
    const height = Math.max(180, Math.round(width * video.videoHeight / video.videoWidth));
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d", { alpha: false }).drawImage(video, 0, 0, width, height);
    const response = await fetch("/api/vision/head-pose", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ frame_base64: canvas.toDataURL("image/jpeg", 0.65) }),
    });
    if (!response.ok) throw new Error(`Analysis service returned HTTP ${response.status}`);
    showPose(await response.json());
  } catch (failure) {
    visionStatus.textContent = "Analysis unavailable";
    orientationLabel.textContent = "Insufficient evidence";
    poseDetail.textContent = failure.message;
  } finally {
    analysisBusy = false;
  }
}

function showPose(pose) {
  if (!pose.face_detected || pose.yaw_degrees === null) {
    visionStatus.textContent = "Face not visible";
    orientationLabel.textContent = "Insufficient evidence";
    poseDetail.textContent = "Move into view and face the camera briefly.";
    yawValue.textContent = "—";
    pitchValue.textContent = "—";
    turnedSince = null;
    lastYaw = null;
    return;
  }
  const yaw = pose.yaw_degrees;
  const pitch = pose.pitch_degrees ?? 0;
  if (lastYaw !== null && Math.abs(yaw - lastYaw) >= 4) movementCount += 1;
  lastYaw = yaw;
  yawValue.textContent = `${yaw.toFixed(1)}°`;
  pitchValue.textContent = `${pitch.toFixed(1)}°`;
  visionStatus.textContent = `Face visible · ${movementCount} head changes`;
  const threshold = Number(yawThresholdInput.value) || 20;
  const holdMs = (Number(holdThresholdInput.value) || 2) * 1000;
  const turned = Math.abs(yaw) > threshold || Math.abs(pitch) > 25;
  if (!turned) {
    turnedSince = null;
    orientationLabel.textContent = "Forward orientation";
    poseDetail.textContent = "Head is near its camera-facing range. This does not confirm studying.";
    return;
  }
  if (turnedSince === null) turnedSince = Date.now();
  const elapsed = Date.now() - turnedSince;
  if (elapsed >= holdMs) {
    orientationLabel.textContent = "Head turned away";
    poseDetail.textContent = `Outside the configured range for ${(elapsed / 1000).toFixed(1)} sec. This alone does not confirm distraction.`;
  } else {
    orientationLabel.textContent = "Head movement detected";
    poseDetail.textContent = "Waiting to see whether the changed orientation continues.";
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
      ? "Camera permission was denied. Allow camera access for localhost in browser settings and retry."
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
  empty.hidden = false;
  previewState.textContent = "Camera stopped";
  startButton.disabled = false;
  stopButton.disabled = true;
  visionStatus.textContent = "Waiting for camera";
  orientationLabel.textContent = "Insufficient evidence";
  poseDetail.textContent = "Waiting for a visible face";
  lastYaw = null;
  turnedSince = null;
}

startButton.addEventListener("click", startCamera);
stopButton.addEventListener("click", stopCamera);
window.addEventListener("pagehide", stopCamera);
checkBackend();
