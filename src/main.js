import * as THREE from "three";

const $ = (selector) => document.querySelector(selector);
const viewport = $("#viewport");
const toast = $("#toast");
const objectiveText = $("#objectiveText");
const statusText = $("#statusText");
const positionReadout = $("#positionReadout");
const cameraButton = $("#cameraButton");
const crosshair = $("#crosshair");
const mapButton = $("#mapButton");
const mapPanel = $("#mapPanel");
const mapCanvas = $("#cityMap");
const mapContext = mapCanvas.getContext("2d");
const terminalPanel = $("#terminalPanel");
const terminalTitle = $("#terminalTitle");
const terminalDescription = $("#terminalDescription");
const terminalContent = $("#terminalContent");
const terminalClose = $("#terminalClose");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07111f);
scene.fog = new THREE.Fog(0x07111f, 48, 150);

const camera = new THREE.PerspectiveCamera(72, 1, 0.1, 220);
const renderer = new THREE.WebGLRenderer({
  antialias: false,
  powerPreference: "low-power",
  alpha: false
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = false;
viewport.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xb9d8ff, 0x182338, 2.0));
const sunlight = new THREE.DirectionalLight(0xd8efff, 1.8);
sunlight.position.set(-25, 45, 20);
scene.add(sunlight);

const materials = {
  ground: new THREE.MeshStandardMaterial({ color: 0x18283a, roughness: 1 }),
  road: new THREE.MeshStandardMaterial({ color: 0x0d1826, roughness: 1 }),
  line: new THREE.MeshBasicMaterial({ color: 0x5e829a }),
  glass: new THREE.MeshStandardMaterial({ color: 0x183a54, metalness: 0.35, roughness: 0.3 }),
  cyan: new THREE.MeshStandardMaterial({ color: 0x54d8ff, emissive: 0x16799c, emissiveIntensity: 1.1 }),
  building: [
    new THREE.MeshStandardMaterial({ color: 0x263b52, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: 0x314d68, roughness: 0.85 }),
    new THREE.MeshStandardMaterial({ color: 0x1d3046, roughness: 0.85 })
  ]
};

const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), materials.ground);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.08;
scene.add(ground);

const grid = new THREE.GridHelper(220, 55, 0x35516b, 0x26394d);
grid.position.y = -0.06;
scene.add(grid);

function box(w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}
function road(x, z, w, d) {
  box(w, 0.08, d, materials.road, x, 0, z);
}
road(0, 0, 220, 11);
road(0, 0, 11, 220);
for (let i = -10; i <= 10; i += 1) {
  if (i === 0) continue;
  box(0.13, 0.015, 1.8, materials.line, i * 5, 0.055, 0);
  box(1.8, 0.015, 0.13, materials.line, 0, 0.055, i * 5);
}

const colliders = [];
function addBuilding(x, z, width, depth, height, index) {
  const body = box(width, height, depth, materials.building[index % 3], x, height / 2, z);
  colliders.push({ x, z, halfW: width / 2 + 0.55, halfD: depth / 2 + 0.55 });

  // Simple facade bands create a readable skyline without expensive window geometry.
  const bandMat = index % 2 ? materials.glass : materials.cyan;
  for (let y = 2.3; y < height - 1; y += 3.2) {
    box(width * 0.82, 0.12, 0.06, bandMat, x, y, z - depth / 2 - 0.04);
    box(0.06, 0.12, depth * 0.82, bandMat, x + width / 2 + 0.04, y, z);
  }
  box(width * 0.62, 0.2, depth * 0.62, materials.glass, x, height + 0.1, z);
  return body;
}

let buildingIndex = 0;
for (let gx = -6; gx <= 6; gx++) {
  for (let gz = -6; gz <= 6; gz++) {
    if ((Math.abs(gx) <= 1 || Math.abs(gz) <= 1) || ((gx === 2 || gx === 3) && gz === 2)) continue;
    const seed = Math.abs(gx * 19 + gz * 13);
    const height = 8 + (seed % 7) * 2.4;
    const width = 4.1 + (seed % 3) * 0.35;
    addBuilding(gx * 9, gz * 9, width, width, height, buildingIndex++);
  }
}

// First walk-in interior: a compact city-services reception building.
const serviceFloor = new THREE.Mesh(
  new THREE.BoxGeometry(9, 0.22, 9),
  new THREE.MeshStandardMaterial({ color: 0x263e52, roughness: 0.9 })
);
serviceFloor.position.set(18, 0.02, 18);
scene.add(serviceFloor);

const serviceWall = new THREE.MeshStandardMaterial({ color: 0x34536b, roughness: 0.82 });
const serviceTrim = new THREE.MeshStandardMaterial({ color: 0x1b2c40, metalness: 0.25, roughness: 0.55 });
const serviceGlow = new THREE.MeshStandardMaterial({
  color: 0x56dcff, emissive: 0x167b9d, emissiveIntensity: 1.25
});
const wallHeight = 4.6;
const wallY = wallHeight / 2;
const wallThickness = 0.38;

// West wall is split to leave a wide, walk-through entrance.
box(wallThickness, wallHeight, 2.4, serviceWall, 13.5, wallY, 15.0);
box(wallThickness, wallHeight, 2.4, serviceWall, 13.5, wallY, 21.0);
box(9, wallHeight, wallThickness, serviceWall, 18, wallY, 13.5);
box(9, wallHeight, wallThickness, serviceWall, 18, wallY, 22.5);
// East wall is split below to connect the lobby to the annex.

// Wall collision is segmented around the open doorway.
colliders.push(
  { x: 13.5, z: 15.0, halfW: 0.48, halfD: 1.35 },
  { x: 13.5, z: 21.0, halfW: 0.48, halfD: 1.35 },
  { x: 18, z: 13.5, halfW: 4.55, halfD: 0.48 },
  { x: 18, z: 22.5, halfW: 4.55, halfD: 0.48 },
);

// Entrance frame and a small illuminated sign.
box(0.18, 3.0, 0.18, serviceTrim, 13.5, 1.5, 16.15);
box(0.18, 3.0, 0.18, serviceTrim, 13.5, 1.5, 19.85);
box(0.18, 0.18, 3.9, serviceGlow, 13.5, 3.05, 18);
box(0.16, 1.05, 3.1, serviceGlow, 12.95, 2.7, 18);

// Reception console, placed well inside the room.
box(1.7, 0.85, 0.8, serviceTrim, 18.9, 0.53, 18);
box(1.35, 0.08, 0.58, serviceGlow, 18.9, 1.0, 18);
box(0.08, 0.48, 0.08, serviceGlow, 18.35, 1.28, 18);
const serviceLight = new THREE.PointLight(0x43cfff, 5, 10, 2);
serviceLight.position.set(18.9, 2.2, 18);
scene.add(serviceLight);

// A connected annex gives the services building a second walk-in room.
const annexFloor = new THREE.Mesh(
  new THREE.BoxGeometry(9, 0.22, 9),
  new THREE.MeshStandardMaterial({ color: 0x20384c, roughness: 0.9 })
);
annexFloor.position.set(27.5, 0.02, 18);
scene.add(annexFloor);

// Split the east lobby wall to create a clear doorway into the annex.
// (The original full east wall is replaced by these two wall segments.)
box(wallThickness, wallHeight, 3.0, serviceWall, 22.5, wallY, 15.0);
box(wallThickness, wallHeight, 3.0, serviceWall, 22.5, wallY, 21.0);
colliders.push(
  { x: 22.5, z: 15.0, halfW: 0.48, halfD: 1.65 },
  { x: 22.5, z: 21.0, halfW: 0.48, halfD: 1.65 }
);
box(0.18, 3.0, 0.18, serviceTrim, 22.5, 1.5, 16.4);
box(0.18, 3.0, 0.18, serviceTrim, 22.5, 1.5, 19.6);
box(0.18, 0.18, 3.2, serviceGlow, 22.5, 3.05, 18);

// Annex outer walls and collision boundaries.
box(9, wallHeight, wallThickness, serviceWall, 27.5, wallY, 13.5);
box(9, wallHeight, wallThickness, serviceWall, 27.5, wallY, 22.5);
box(wallThickness, wallHeight, 9, serviceWall, 32.0, wallY, 18);
colliders.push(
  { x: 27.5, z: 13.5, halfW: 4.55, halfD: 0.48 },
  { x: 27.5, z: 22.5, halfW: 4.55, halfD: 0.48 },
  { x: 32.0, z: 18, halfW: 0.48, halfD: 4.55 }
);

// Transit desk: a second point of interest in the connected annex.
box(1.9, 0.85, 0.85, serviceTrim, 29.2, 0.53, 18);
box(1.55, 0.08, 0.62, serviceGlow, 29.2, 1.0, 18);
const transitLight = new THREE.PointLight(0x43cfff, 4, 8, 2);
transitLight.position.set(29.2, 2.1, 18);
scene.add(transitLight);

// A small public plaza and an interactable city information beacon.
const plaza = new THREE.Mesh(
  new THREE.CylinderGeometry(4.2, 4.2, 0.22, 20),
  new THREE.MeshStandardMaterial({ color: 0x2a526c, emissive: 0x092234 })
);
plaza.position.set(0, 0.1, -17);
scene.add(plaza);
const beaconBase = new THREE.Mesh(
  new THREE.CylinderGeometry(0.8, 1.05, 0.45, 10),
  materials.glass
);
beaconBase.position.set(0, 0.42, -17);
scene.add(beaconBase);
const beacon = new THREE.Mesh(
  new THREE.CylinderGeometry(0.2, 0.48, 4.8, 8),
  materials.cyan
);
beacon.position.set(0, 2.95, -17);
scene.add(beacon);
const beaconLight = new THREE.PointLight(0x45cfff, 14, 14, 2);
beaconLight.position.set(0, 4.2, -17);
scene.add(beaconLight);

// Street lamps are deliberately low-poly and do not cast real-time shadows.
for (let i = -8; i <= 8; i += 2) {
  for (const side of [-1, 1]) {
    const x = i * 6;
    const z = side * 8.5;
    box(0.16, 3.1, 0.16, materials.glass, x, 1.55, z);
    box(1.1, 0.12, 0.16, materials.glass, x + 0.45, 3.05, z);
    box(0.35, 0.16, 0.3, materials.cyan, x + 0.9, 2.98, z);
  }
}

const player = new THREE.Group();
const suitMat = new THREE.MeshStandardMaterial({ color: 0x5bc7e8, roughness: 0.62 });
const darkSuitMat = new THREE.MeshStandardMaterial({ color: 0x243b50, roughness: 0.72 });
const jointMat = new THREE.MeshStandardMaterial({ color: 0x35546a, roughness: 0.7 });
const visorMat = new THREE.MeshStandardMaterial({
  color: 0x102c45, metalness: 0.48, roughness: 0.28
});
const accentMat = new THREE.MeshStandardMaterial({
  color: 0x8beaff, emissive: 0x17627b, emissiveIntensity: 0.65
});

function addSuitPart(parent, geometry, material, x, y, z) {
  const part = new THREE.Mesh(geometry, material);
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

// Humanoid astronaut proportions: separate torso, head, arms, hands, legs and boots.
addSuitPart(player, new THREE.CapsuleGeometry(0.29, 0.48, 4, 8), suitMat, 0, 1.12, 0);
addSuitPart(player, new THREE.BoxGeometry(0.43, 0.24, 0.3), darkSuitMat, 0, 0.78, 0);
addSuitPart(player, new THREE.CylinderGeometry(0.105, 0.12, 0.16, 8), jointMat, 0, 1.49, 0);

const head = new THREE.Group();
head.position.set(0, 1.72, 0);
player.add(head);
addSuitPart(head, new THREE.SphereGeometry(0.235, 12, 10), suitMat, 0, 0, 0);
const faceplate = addSuitPart(
  head,
  new THREE.SphereGeometry(0.177, 12, 8),
  visorMat,
  0, 0.015, -0.145
);
faceplate.scale.set(1.0, 0.78, 0.42);
addSuitPart(head, new THREE.BoxGeometry(0.32, 0.055, 0.07), accentMat, 0, -0.13, -0.18);

const backpack = addSuitPart(
  player, new THREE.BoxGeometry(0.42, 0.58, 0.24), darkSuitMat, 0, 1.08, 0.31
);
addSuitPart(player, new THREE.BoxGeometry(0.28, 0.12, 0.08), accentMat, 0, 1.27, 0.45);

const armPivots = [];
for (const side of [-1, 1]) {
  const arm = new THREE.Group();
  arm.position.set(side * 0.36, 1.36, 0);
  player.add(arm);
  addSuitPart(arm, new THREE.SphereGeometry(0.16, 8, 6), jointMat, 0, 0, 0);
  addSuitPart(arm, new THREE.CapsuleGeometry(0.125, 0.34, 3, 6), suitMat, 0, -0.25, 0);
  addSuitPart(arm, new THREE.SphereGeometry(0.115, 8, 6), jointMat, 0, -0.49, 0);
  addSuitPart(arm, new THREE.CapsuleGeometry(0.105, 0.27, 3, 6), suitMat, 0, -0.68, 0);
  addSuitPart(arm, new THREE.SphereGeometry(0.105, 8, 6), darkSuitMat, 0, -0.89, -0.015);
  addSuitPart(arm, new THREE.BoxGeometry(0.16, 0.09, 0.12), accentMat, 0, -0.22, -0.105);
  armPivots.push(arm);
}

const legPivots = [];
for (const side of [-1, 1]) {
  const leg = new THREE.Group();
  leg.position.set(side * 0.14, 0.75, 0);
  player.add(leg);
  addSuitPart(leg, new THREE.CapsuleGeometry(0.145, 0.35, 3, 6), suitMat, 0, -0.22, 0);
  addSuitPart(leg, new THREE.SphereGeometry(0.125, 8, 6), jointMat, 0, -0.46, 0);
  addSuitPart(leg, new THREE.CapsuleGeometry(0.12, 0.31, 3, 6), suitMat, 0, -0.65, 0);
  addSuitPart(leg, new THREE.BoxGeometry(0.25, 0.16, 0.38), darkSuitMat, 0, -0.91, -0.055);
  addSuitPart(leg, new THREE.BoxGeometry(0.17, 0.045, 0.07), accentMat, 0, -0.88, -0.245);
  legPivots.push(leg);
}

player.position.set(0, 0, 5);
scene.add(player);
const keys = new Set();
const moveInput = new THREE.Vector2();
let yaw = 0;
let pitch = -0.12;
let verticalVelocity = 0;
let grounded = true;
let thirdPerson = false;
let joystickPointer = null;
let joyOrigin = { x: 0, y: 0 };
let joyVector = { x: 0, y: 0 };
let draggingPointer = null;
let lastPointer = { x: 0, y: 0 };
let toastUntil = 0;
let hasVisitedBeacon = false;
let hasVisitedServices = false;
let hasVisitedTransitDesk = false;
let activeGamepadIndex = null;
let previousGamepadButtons = [];
let lastSaveAt = 0;

const SAVE_KEY = "nexus-living-universe-save-v1";
function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const save = JSON.parse(raw);
    if (save.version !== 1) return;
    const x = Number(save.x);
    const z = Number(save.z);
    const savedYaw = Number(save.yaw);
    const savedPitch = Number(save.pitch);
    if (![x, z, savedYaw, savedPitch].every(Number.isFinite)) return;
    if (Math.abs(x) > 100 || Math.abs(z) > 100 || isBlocked(x, z)) return;
    player.position.set(x, 0, z);
    yaw = savedYaw;
    pitch = THREE.MathUtils.clamp(savedPitch, -1, 0.72);
    if (save.thirdPerson === true) {
      thirdPerson = true;
      player.visible = true;
      cameraButton.textContent = "THIRD PERSON";
      crosshair.style.opacity = "0";
    }
    showToast("Saved progress restored.");
  } catch (error) {
    console.warn("NEXUS save could not be loaded:", error);
  }
}
function saveProgress() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      version: 1,
      x: player.position.x,
      z: player.position.z,
      yaw,
      pitch,
      thirdPerson
    }));
    statusText.textContent = "Progress saved on this device";
  } catch (error) {
    statusText.textContent = "Local save unavailable in this browser";
    console.warn("NEXUS save could not be written:", error);
  }
}
loadProgress();
window.addEventListener("pagehide", saveProgress);

function gamepadButtonPressed(gamepad, index) {
  const pressed = Boolean(gamepad.buttons[index]?.pressed);
  const wasPressed = Boolean(previousGamepadButtons[index]);
  previousGamepadButtons[index] = pressed;
  return pressed && !wasPressed;
}

function readGamepad() {
  if (!navigator.getGamepads) return null;
  const pads = navigator.getGamepads();
  for (let i = 0; i < pads.length; i += 1) {
    if (pads[i]?.connected) return pads[i];
  }
  return null;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  toastUntil = performance.now() + 2300;
}
function updateCamera() {
  const target = player.position.clone().add(new THREE.Vector3(0, 1.38, 0));
  const direction = new THREE.Vector3(
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    -Math.cos(yaw) * Math.cos(pitch)
  );
  if (thirdPerson) {
    camera.position.copy(target).addScaledVector(direction, -5.8);
    camera.position.y += 1.15;
    camera.lookAt(target);
  } else {
    camera.position.copy(target);
    camera.lookAt(target.clone().add(direction));
  }
}
function setCameraMode() {
  thirdPerson = !thirdPerson;
  cameraButton.textContent = thirdPerson ? "THIRD PERSON" : "FIRST PERSON";
  player.visible = thirdPerson;
  crosshair.style.opacity = thirdPerson ? "0" : "1";
  showToast(thirdPerson ? "Third-person view" : "First-person view");
}
cameraButton.addEventListener("click", setCameraMode);

function setMapOpen(open) {
  mapPanel.hidden = !open;
  mapButton.setAttribute("aria-expanded", String(open));
  mapButton.textContent = open ? "CLOSE MAP" : "MAP";
  if (open) drawCityMap();
}
function toggleMap() { setMapOpen(mapPanel.hidden); }
mapButton.addEventListener("click", toggleMap);

function drawCityMap() {
  const ctx = mapContext;
  const size = 220;
  const center = size / 2;
  const scale = 1.7;
  const point = (x, z) => ({ x: center + x * scale, y: center + z * scale });
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#0b1c2b";
  ctx.fillRect(0, 0, size, size);

  // Simplified city blocks and the two main avenues.
  for (let gx = -6; gx <= 6; gx += 1) {
    for (let gz = -6; gz <= 6; gz += 1) {
      if (Math.abs(gx) <= 1 || Math.abs(gz) <= 1 || ((gx === 2 || gx === 3) && gz === 2)) continue;
      const p = point(gx * 9, gz * 9);
      ctx.fillStyle = "#203b50";
      ctx.fillRect(p.x - 3.5, p.y - 3.5, 7, 7);
    }
  }
  ctx.fillStyle = "#304d63";
  ctx.fillRect(0, center - 5, size, 10);
  ctx.fillRect(center - 5, 0, 10, size);
  ctx.strokeStyle = "rgba(112,174,205,.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(center, 0); ctx.lineTo(center, size);
  ctx.moveTo(0, center); ctx.lineTo(size, center);
  ctx.stroke();

  const beaconPoint = point(0, -17);
  ctx.fillStyle = "#59ddff";
  ctx.beginPath(); ctx.arc(beaconPoint.x, beaconPoint.y, 5, 0, Math.PI * 2); ctx.fill();
  const servicesPoint = point(18.9, 18);
  const transitPoint = point(29.2, 18);
  ctx.fillStyle = "#e9b86b";
  ctx.fillRect(servicesPoint.x - 4, servicesPoint.y - 4, 8, 8);
  ctx.fillStyle = "#b8a0ff";
  ctx.fillRect(transitPoint.x - 4, transitPoint.y - 4, 8, 8);

  const playerPoint = point(player.position.x, player.position.z);
  ctx.save();
  ctx.translate(playerPoint.x, playerPoint.y);
  ctx.rotate(yaw);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#0b1c2b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -8); ctx.lineTo(5.5, 6); ctx.lineTo(0, 3); ctx.lineTo(-5.5, 6);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

document.addEventListener("keydown", (event) => {
  keys.add(event.code);
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) event.preventDefault();
  if (event.code === "KeyC" && !event.repeat) setCameraMode();
  if (event.code === "KeyM" && !event.repeat) toggleMap();
  if (event.code === "KeyE" && !event.repeat) interact();
});
document.addEventListener("keyup", (event) => keys.delete(event.code));
window.addEventListener("blur", () => keys.clear());

function openTerminal(kind) {
  const isTransit = kind === "transit";
  terminalTitle.textContent = isTransit ? "TRANSIT OFFICE" : "CITY SERVICES";
  terminalDescription.textContent = isTransit
    ? "Local transport directory for the Earth megacity. These are prototype destinations; vehicles and live route schedules are not implemented yet."
    : "Welcome to the city administration network. This reception is an early prototype of the services residents will be able to access.";
  const entries = isTransit
    ? [
        ["Central Plaza", "Public information beacon and main meeting point.", "CITY · ACTIVE"],
        ["City Services", "Administration reception and resident support.", "CITY · ACTIVE"],
        ["Orbital Terminal", "Future connection to the spaceport and orbital traffic.", "PLANNED"]
      ]
    : [
        ["Resident Information", "A future profile for your city identity and local permissions.", "IN DEVELOPMENT"],
        ["City Support", "A future place to report infrastructure and service problems.", "IN DEVELOPMENT"],
        ["Public Directory", "Find public buildings and important city locations.", "PROTOTYPE"]
      ];
  terminalContent.replaceChildren();
  for (const [name, detail, state] of entries) {
    const row = document.createElement("div");
    row.className = "terminal-entry";
    const copy = document.createElement("div");
    const heading = document.createElement("strong");
    heading.textContent = name;
    const description = document.createElement("span");
    description.textContent = detail;
    const badge = document.createElement("em");
    badge.textContent = state;
    copy.append(heading, description);
    row.append(copy, badge);
    terminalContent.append(row);
  }
  terminalPanel.hidden = false;
  terminalClose.focus();
}
function closeTerminal() { terminalPanel.hidden = true; }
terminalClose.addEventListener("click", closeTerminal);
terminalPanel.addEventListener("click", (event) => {
  if (event.target === terminalPanel) closeTerminal();
});
document.addEventListener("keydown", (event) => {
  if (event.code === "Escape" && !terminalPanel.hidden) closeTerminal();
});

function interact() {
  const serviceDistance = Math.hypot(player.position.x - 18.9, player.position.z - 18);
  if (serviceDistance < 3.2) {
    hasVisitedServices = true;
    objectiveText.textContent = "City Services visited";
    statusText.textContent = "Reception terminal opened";
    openTerminal("services");
    return;
  }
  const transitDistance = Math.hypot(player.position.x - 29.2, player.position.z - 18);
  if (transitDistance < 3.2) {
    hasVisitedTransitDesk = true;
    objectiveText.textContent = "Transit desk visited";
    statusText.textContent = "Transit directory opened";
    openTerminal("transit");
    return;
  }
  const beaconDistance = Math.hypot(player.position.x, player.position.z + 17);
  if (beaconDistance < 6.5) {
    hasVisitedBeacon = true;
    objectiveText.textContent = "Beacon activated";
    statusText.textContent = "First city objective completed";
    showToast("City beacon activated. Nice exploration!");
  } else {
    showToast("Explore the city: find the blue beacon or the City Services entrance.");
  }
}
$("#interactButton").addEventListener("click", interact);

function jump() {
  if (!grounded) return;
  verticalVelocity = 7.1;
  grounded = false;
}
$("#jumpButton").addEventListener("pointerdown", (event) => {
  event.preventDefault();
  jump();
});

const joystick = $("#joystick");
const knob = $("#joyKnob");
joystick.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  joystickPointer = event.pointerId;
  joystick.setPointerCapture(event.pointerId);
  const rect = joystick.getBoundingClientRect();
  joyOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  updateJoystick(event);
});
joystick.addEventListener("pointermove", (event) => {
  if (event.pointerId === joystickPointer) updateJoystick(event);
});
function updateJoystick(event) {
  const dx = event.clientX - joyOrigin.x;
  const dy = event.clientY - joyOrigin.y;
  const distance = Math.hypot(dx, dy);
  const max = 42;
  const scale = distance > max ? max / distance : 1;
  joyVector = { x: (dx * scale) / max, y: (dy * scale) / max };
  knob.style.transform = `translate(calc(-50% + ${dx * scale}px), calc(-50% + ${dy * scale}px))`;
}
function releaseJoystick(event) {
  if (event.pointerId !== joystickPointer) return;
  joystickPointer = null;
  joyVector = { x: 0, y: 0 };
  knob.style.transform = "translate(-50%, -50%)";
}
joystick.addEventListener("pointerup", releaseJoystick);
joystick.addEventListener("pointercancel", releaseJoystick);

// Dragging on the open play area rotates the camera on both touchscreens and desktop.
renderer.domElement.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  draggingPointer = event.pointerId;
  lastPointer = { x: event.clientX, y: event.clientY };
  renderer.domElement.setPointerCapture(event.pointerId);
});
renderer.domElement.addEventListener("pointermove", (event) => {
  if (event.pointerId !== draggingPointer) return;
  const dx = event.clientX - lastPointer.x;
  const dy = event.clientY - lastPointer.y;
  yaw -= dx * (event.pointerType === "touch" ? 0.006 : 0.004);
  pitch = THREE.MathUtils.clamp(pitch - dy * 0.004, -1.0, 0.72);
  lastPointer = { x: event.clientX, y: event.clientY };
});
function stopDragging(event) {
  if (event.pointerId === draggingPointer) draggingPointer = null;
}
renderer.domElement.addEventListener("pointerup", stopDragging);
renderer.domElement.addEventListener("pointercancel", stopDragging);

function isBlocked(x, z) {
  if (Math.abs(x) > 102 || Math.abs(z) > 102) return true;
  return colliders.some((item) =>
    Math.abs(x - item.x) < item.halfW && Math.abs(z - item.z) < item.halfD
  );
}
function resize() {
  const width = Math.max(1, viewport.clientWidth);
  const height = Math.max(1, viewport.clientHeight);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
window.addEventListener("resize", resize);
resize();

let previousTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - previousTime) / 1000, 0.04);
  previousTime = now;
  if (now - lastSaveAt >= 5000) {
    saveProgress();
    lastSaveAt = now;
  }

  const gamepad = readGamepad();
  let padForward = 0;
  let padStrafe = 0;
  let padSprint = false;

  if (gamepad) {
    if (activeGamepadIndex !== gamepad.index) {
      activeGamepadIndex = gamepad.index;
      previousGamepadButtons = [];
      showToast("Xbox controller connected");
      statusText.textContent = "Xbox controller ready · A jump · X interact · Y camera";
    }
    const deadzone = (value) => Math.abs(value) < 0.18 ? 0 : Math.sign(value) * (Math.abs(value) - 0.18) / 0.82;
    padStrafe = deadzone(gamepad.axes[0] || 0);
    padForward = -deadzone(gamepad.axes[1] || 0);

    // Standard Xbox / PlayStation layout: A/Cross jump, X/Square interact,
    // Y/Triangle camera, and left bumper sprint.
    if (gamepadButtonPressed(gamepad, 0)) jump();
    if (gamepadButtonPressed(gamepad, 2)) interact();
    if (gamepadButtonPressed(gamepad, 3)) setCameraMode();
    padSprint = Boolean(gamepad.buttons[4]?.pressed);

    // Right stick controls camera look.
    yaw -= deadzone(gamepad.axes[2] || 0) * dt * 2.4;
    pitch = THREE.MathUtils.clamp(
      pitch - deadzone(gamepad.axes[3] || 0) * dt * 1.8,
      -1.0,
      0.72
    );
  } else if (activeGamepadIndex !== null) {
    activeGamepadIndex = null;
    previousGamepadButtons = [];
    showToast("Controller disconnected");
    statusText.textContent = "Controller disconnected · Touch and keyboard still available";
  }

  const forward = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0)
    - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) - joyVector.y + padForward;
  const strafe = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0)
    - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0) + joyVector.x + padStrafe;
  moveInput.set(strafe, forward);
  if (moveInput.lengthSq() > 1) moveInput.normalize();

  const speed = keys.has("ShiftLeft") || keys.has("ShiftRight") || padSprint ? 8.5 : 6.1;
  const dx = (Math.cos(yaw) * moveInput.x + Math.sin(yaw) * moveInput.y) * speed * dt;
  const dz = (Math.sin(yaw) * moveInput.x - Math.cos(yaw) * moveInput.y) * speed * dt;
  if (!isBlocked(player.position.x + dx, player.position.z)) player.position.x += dx;
  if (!isBlocked(player.position.x, player.position.z + dz)) player.position.z += dz;

  if (keys.has("Space") && grounded) jump();
  verticalVelocity -= 18 * dt;
  player.position.y += verticalVelocity * dt;
  if (player.position.y <= 0) {
    player.position.y = 0;
    verticalVelocity = 0;
    grounded = true;
  }

  const moving = moveInput.lengthSq() > 0.025 && grounded;
  const walkCycle = moving ? Math.sin(now * (padSprint || keys.has("ShiftLeft") || keys.has("ShiftRight") ? 0.014 : 0.010)) : 0;
  armPivots[0].rotation.x = walkCycle * 0.48;
  armPivots[1].rotation.x = -walkCycle * 0.48;
  legPivots[0].rotation.x = -walkCycle * 0.52;
  legPivots[1].rotation.x = walkCycle * 0.52;
  // The model's face points along local -Z, so its body yaw is the inverse of camera yaw.
  player.rotation.y = -yaw;

  updateCamera();
  if (!mapPanel.hidden) drawCityMap();
  positionReadout.textContent = `Sector 01 · ${player.position.x.toFixed(0)}, ${player.position.z.toFixed(0)}`;
  if (hasVisitedBeacon && objectiveText.textContent !== "Beacon activated") {
    objectiveText.textContent = "Beacon activated";
  }
  if (now > toastUntil) toast.classList.remove("visible");
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
