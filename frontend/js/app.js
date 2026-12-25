const apiStatus = document.querySelector("#apiStatus");
const apiDetail = document.querySelector("#apiDetail");
const apiPill = document.querySelector("#apiPill");
const sidebarDot = document.querySelector("#sidebarDot");
const sidebarStatus = document.querySelector("#sidebarStatus");
const video = document.querySelector("#cameraVideo");
const empty = document.querySelector("#previewEmpty");
const error = document.querySelector("#cameraError");
const startButton = document.querySelector("#startCamera");
const stopButton = document.querySelector("#stopCamera");
const previewState = document.querySelector("#previewState");
let cameraStream = null;

async function checkBackend() {
  try {
    const response = await fetch("/api/system/health", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const health = await response.json();
    apiStatus.textContent = "Online";
    apiDetail.textContent = `API v${health.version} · dashboard served by FastAPI`;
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

async function startCamera() {
  error.textContent = "";
  if (!navigator.mediaDevices?.getUserMedia) {
    error.textContent = "Camera preview requires HTTPS or localhost and browser camera support.";
    return;
  }
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
    video.srcObject = cameraStream;
    video.classList.add("on");
    empty.hidden = true;
    previewState.textContent = "Camera preview active";
    startButton.disabled = true;
    stopButton.disabled = false;
  } catch (failure) {
    error.textContent = failure.name === "NotAllowedError"
      ? "Camera permission was denied. Allow camera access for localhost in browser settings and retry."
      : `Could not start camera: ${failure.message}`;
  }
}

function stopCamera() {
  cameraStream?.getTracks().forEach((track) => track.stop());
  cameraStream = null;
  video.srcObject = null;
  video.classList.remove("on");
  empty.hidden = false;
  previewState.textContent = "Camera stopped";
  startButton.disabled = false;
  stopButton.disabled = true;
}

startButton.addEventListener("click", startCamera);
stopButton.addEventListener("click", stopCamera);
window.addEventListener("pagehide", stopCamera);
checkBackend();
