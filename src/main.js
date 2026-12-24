import * as THREE from "three";

const viewport = document.querySelector("#viewport");
const toast = document.querySelector("#toast");
const objectiveText = document.querySelector("#objectiveText");
const statusText = document.querySelector("#statusText");
const positionReadout = document.querySelector("#positionReadout");
const cameraButton = document.querySelector("#cameraButton");
const crosshair = document.querySelector("#crosshair");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07111f);
scene.fog = new THREE.Fog(0x07111f, 42, 155);

const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 220);
camera.position.set(0, 2, 7);

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "low-power" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
viewport.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xb9d8ff, 0x182338, 2.0));
const sun = new THREE.DirectionalLight(0xffffff, 2.0);
sun.position.set(-25, 45, 20);
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(220, 220),
  new THREE.MeshStandardMaterial({ color: 0x18283a, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.06;
scene.add(ground);

const grid = new THREE.GridHelper(220, 55, 0x35516b, 0x26394d);
grid.position.y = -0.045;
scene.add(grid);

const roadMat = new THREE.MeshStandardMaterial({ color: 0x101a27, roughness: 1 });
function road(x, z, w, d) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), roadMat);
  mesh.position.set(x, 0, z);
  scene.add(mesh);
}
road(0, 0, 220, 10);
road(0, 0, 10, 220);

const buildingMats = [
  new THREE.MeshStandardMaterial({ color: 0x263b52, roughness: 0.8 }),
  new THREE.MeshStandardMaterial({ color: 0x314d68, roughness: 0.8 }),
  new THREE.MeshStandardMaterial({ color: 0x1d3046, roughness: 0.8 })
];
const buildings = [];
for (let x = -6; x <= 6; x++) {
  for (let z = -6; z <= 6; z++) {
    if (Math.abs(x) < 2 || Math.abs(z) < 2) continue;
    const h = 4 + ((Math.abs(x * 13 + z * 7) % 8) * 1.8);
    const w = 3.2 + ((x + z + 20) % 3) * 0.25;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, w),
      buildingMats[Math.abs(x * 3 + z) % buildingMats.length]
    );
    mesh.position.set(x * 9, h / 2, z * 9);
    scene.add(mesh);
    buildings.push({ x: mesh.position.x, z: mesh.position.z, radius: w * 0.62, height: h });
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.78, 0.18, w * 0.78),
      new THREE.MeshStandardMaterial({ color: 0x4a9cc4, emissive: 0x12374b })
    );
    roof.position.set(mesh.position.x, h + 0.08, mesh.position.z);
    scene.add(roof);
  }
}

const plaza = new THREE.Mesh(
  new THREE.CylinderGeometry(3.2, 3.2, 0.22, 16),
  new THREE.MeshStandardMaterial({ color: 0x2a526c, emissive: 0x092234 })
);
plaza.position.set(0, 0.08, -16);
scene.add(plaza);
const beacon = new THREE.Mesh(
  new THREE.CylinderGeometry(0.22, 0.5, 5, 8),
  new THREE.MeshStandardMaterial({ color: 0x54d8ff, emissive: 0x1b8db5, emissiveIntensity: 1.4 })
);
beacon.position.set(0, 2.7, -16);
scene.add(beacon);

const player = new THREE.Group();
const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.42, 0.75, 3, 6),
  new THREE.MeshStandardMaterial({ color: 0x5bc7e8, roughness: 0.55 })
);
body.position.y = 0.92;
player.add(body);
const visor = new THREE.Mesh(
  new THREE.SphereGeometry(0.25, 8, 6),
  new THREE.MeshStandardMaterial({ color: 0x102c45, metalness: 0.5, roughness: 0.3 })
);
visor.scale.set(1.15, 0.65, 0.55);
visor.position.set(0, 1.55, -0.28);
player.add(visor);
player.position.set(0, 0, 5);
scene.add(player);

const keys = new Set();
const velocity = new THREE.Vector3();
const moveInput = new THREE.Vector2();
let yaw = 0;
let pitch = -0.12;
let verticalVelocity = 0;
let grounded = true;
let thirdPerson = false;
let joystickPointer = null;
let joyOrigin = { x: 0, y: 0 };
let joyVector = { x: 0, y: 0 };
let lastToast = 0;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  lastToast = performance.now();
}
function updateCamera() {
  const target = player.position.clone().add(new THREE.Vector3(0, 1.35, 0));
  const direction = new THREE.Vector3(
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    -Math.cos(yaw) * Math.cos(pitch)
  );
  if (thirdPerson) {
    camera.position.copy(target).addScaledVector(direction, -5.5);
    camera.position.y += 1.2;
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
  showToast(thirdPerson ? "Third-person camera enabled" : "First-person camera enabled");
  updateCamera();
}
cameraButton.addEventListener("click", setCameraMode);
document.addEventListener("keydown", (event) => {
  keys.add(event.code);
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) event.preventDefault();
  if (event.code === "KeyC" && !event.repeat) setCameraMode();
  if (event.code === "KeyE" && !event.repeat) interact();
});
document.addEventListener("keyup", (event) => keys.delete(event.code));

function interact() {
  objectiveText.textContent = "City beacon inspected";
  statusText.textContent = "Interaction system test passed";
  showToast("Beacon registered — interaction works.");
}
document.querySelector("#interactButton").addEventListener("click", interact);
function jump() {
  if (!grounded) return;
  verticalVelocity = 7.2;
  grounded = false;
}
document.querySelector("#jumpButton").addEventListener("pointerdown", (event) => {
  event.preventDefault();
  jump();
});

const joystick = document.querySelector("#joystick");
const knob = document.querySelector("#joyKnob");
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
  const length = Math.hypot(dx, dy);
  const max = 43;
  const scale = length > max ? max / length : 1;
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

let dragging = false;
let lastPointer = { x: 0, y: 0 };
renderer.domElement.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" && event.button === 0) {
    dragging = true;
    lastPointer = { x: event.clientX, y: event.clientY };
    renderer.domElement.setPointerCapture(event.pointerId);
  }
});
renderer.domElement.addEventListener("pointermove", (event) => {
  if (!dragging || event.pointerType !== "mouse") return;
  yaw -= (event.clientX - lastPointer.x) * 0.004;
  pitch = THREE.MathUtils.clamp(pitch - (event.clientY - lastPointer.y) * 0.003, -1.05, 0.75);
  lastPointer = { x: event.clientX, y: event.clientY };
});
renderer.domElement.addEventListener("pointerup", () => dragging = false);
renderer.domElement.addEventListener("pointercancel", () => dragging = false);

function blockedAt(x, z) {
  if (Math.abs(x) > 102 || Math.abs(z) > 102) return true;
  return buildings.some((b) => Math.abs(x - b.x) < b.radius + 0.48 && Math.abs(z - b.z) < b.radius + 0.48);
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

let previous = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - previous) / 1000, 0.04);
  previous = now;

  const forward = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0) - joyVector.y;
  const strafe = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0) + joyVector.x;
  moveInput.set(strafe, forward);
  if (moveInput.lengthSq() > 1) moveInput.normalize();

  const speed = 6.2;
  const dx = (Math.cos(yaw) * moveInput.x + Math.sin(yaw) * moveInput.y) * speed * dt;
  const dz = (Math.sin(yaw) * moveInput.x - Math.cos(yaw) * moveInput.y) * speed * dt;
  if (!blockedAt(player.position.x + dx, player.position.z)) player.position.x += dx;
  if (!blockedAt(player.position.x, player.position.z + dz)) player.position.z += dz;

  if (keys.has("Space") && grounded) jump();
  verticalVelocity -= 18 * dt;
  player.position.y += verticalVelocity * dt;
  if (player.position.y <= 0) {
    player.position.y = 0;
    verticalVelocity = 0;
    grounded = true;
  }

  updateCamera();
  positionReadout.textContent = `Sector 01 · ${player.position.x.toFixed(0)}, ${player.position.z.toFixed(0)}`;
  if (now - lastToast > 2600) toast.classList.remove("visible");
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
