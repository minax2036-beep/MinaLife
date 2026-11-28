import * as THREE from "three";

const root = document.querySelector("#scene");
const loading = document.querySelector("#loading");
const noticeText = document.querySelector("#notice-text");
const pauseButton = document.querySelector("#pause-button");
const helpPanel = document.querySelector("#help-panel");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x83d4df);
scene.fog = new THREE.Fog(0x83d4df, 48, 105);

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 180);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
renderer.outputColorSpace = THREE.SRGBColorSpace;
// Disable shadow maps for compatibility with low-end / integrated GPUs.
renderer.shadowMap.enabled = false;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe6fbff, 0x82935b, 2.15));
const sun = new THREE.DirectionalLight(0xfff0ce, 2.0);
sun.position.set(-18, 28, 16);
sun.castShadow = false;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 75;
sun.shadow.camera.left = -26;
sun.shadow.camera.right = 26;
sun.shadow.camera.top = 26;
sun.shadow.camera.bottom = -26;
sun.shadow.bias = -0.0008;
sun.shadow.normalBias = 0.035;
sun.shadow.radius = 3;
scene.add(sun);

const world = new THREE.Group();
scene.add(world);

// Calm tropical sea.
const water = new THREE.Mesh(
  new THREE.CircleGeometry(90, 96),
  new THREE.MeshBasicMaterial({
    color: 0x39b9ce,
    side: THREE.DoubleSide,
    depthWrite: false
  })
);
water.rotation.x = -Math.PI / 2;
water.position.y = -0.28;
water.renderOrder = -1;
world.add(water);

function makeMaterial(color, roughness = 1) {
  return new THREE.MeshStandardMaterial({ color, roughness, flatShading: true });
}

function addBox(parent, x, y, z, sx, sy, sz, color, rotation = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), makeMaterial(color));
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotation;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  parent.add(mesh);
  return mesh;
}

function addIslandLayer(points, color, y, depth = 0.45) {
  // Use a single flat polygon instead of ExtrudeGeometry.
  // This avoids long, thin side-face artifacts on some integrated GPUs.
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const geometry = new THREE.ShapeGeometry(shape);
  geometry.rotateX(-Math.PI / 2);

  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 1,
    flatShading: false,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(geometry, material);
  // Keep the former top surface height while removing the extrusion sides.
  mesh.position.y = y + depth;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  world.add(mesh);
  return mesh;
}

// A broad, almost rectangular island with a few natural coves.
const beachOutline = [
  [-16, -10], [-14, -12], [-8, -12], [-5, -11.5], [2, -12],
  [8, -12], [14, -11], [16, -8], [15.5, -4], [16, 1],
  [15, 5], [16, 9], [13, 11], [7, 11.5], [2, 11],
  [-4, 12], [-10, 11], [-15, 10], [-16, 6], [-15, 1],
  [-16, -4]
];
const grassOutline = [
  [-14.2, -9.2], [-12.8, -10.2], [-7, -10.2], [-3, -10],
  [3, -10.3], [9, -10], [13.6, -9.2], [14, -6],
  [13.7, -2], [14, 2], [13.2, 7], [11.5, 9.2],
  [6, 9.7], [1, 9.3], [-5, 10], [-10, 9.2], [-13.8, 8],
  [-14.2, 4], [-13.8, -1], [-14.4, -5]
];
addIslandLayer(beachOutline, 0xdcc58e, -0.12, 0.72);
addIslandLayer(grassOutline, 0x91bd59, 0.60, 0.18);

// Soft grass variation in broad, rectangular garden plots.
const grassPatchColors = [0x9bc765, 0x88b954, 0xa2c96a, 0x83b451];
const patches = [
  [-10, -6.3, 5.2, 2.1], [-3.8, -7.0, 4.6, 1.7], [4.2, -6.8, 5.4, 2.2],
  [10, -2.8, 4.0, 2.0], [-10.0, -1.5, 4.6, 2.6], [-3.8, 1.7, 5.5, 2.2],
  [4.0, 2.0, 5.4, 2.1], [-9.0, 6.0, 5.5, 1.8], [2.0, 7.0, 4.8, 1.5]
];
for (let i = 0; i < patches.length; i++) {
  const [x, z, w, h] = patches[i];
  const patch = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ color: grassPatchColors[i % grassPatchColors.length], roughness: 1 })
  );
  patch.rotation.x = -Math.PI / 2;
  patch.position.set(x, 0.86, z);
  world.add(patch);
}

// Small tufts add texture without using heavy grass geometry.
const tuftMaterial = makeMaterial(0x6d9e48);
for (let i = 0; i < 105; i++) {
  const x = -13 + Math.random() * 26;
  const z = -9 + Math.random() * 18;
  if (Math.abs(x) < 3.8 && Math.abs(z) < 3.5) continue;
  const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.32, 3), tuftMaterial);
  tuft.position.set(x, 0.91, z);
  tuft.rotation.z = (Math.random() - 0.5) * 0.5;
  world.add(tuft);
}

// Tropical palm trees around the shore.
function addPalm(x, z, scale = 1, lean = 0) {
  const palm = new THREE.Group();
  palm.position.set(x, 0.78, z);
  palm.scale.setScalar(scale);
  palm.rotation.z = lean;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.25, 2.7, 6),
    makeMaterial(0x9a7045)
  );
  trunk.position.y = 1.35;
  trunk.rotation.z = -0.08;
  trunk.castShadow = false;
  palm.add(trunk);

  const crownY = 2.68;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 2.25, 4),
      makeMaterial(i % 2 ? 0x269b62 : 0x36aa68)
    );
    leaf.position.set(Math.cos(angle) * 0.72, crownY - 0.18, Math.sin(angle) * 0.72);
    leaf.rotation.z = Math.PI / 2.6;
    leaf.rotation.y = -angle;
    leaf.scale.y = 1;
    leaf.castShadow = false;
    palm.add(leaf);
  }
  const coconuts = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), makeMaterial(0x76502e));
  coconuts.position.set(0, crownY - 0.12, 0);
  palm.add(coconuts);
  world.add(palm);
}
[
  [-14.2, -8.2, 1.0, -0.08], [-10.8, -11.0, 0.8, 0.04],
  [-4.0, -11.0, 0.85, -0.04], [4.5, -11.0, 0.9, 0.06],
  [11.5, -10.0, 0.9, -0.05], [15.0, -6.0, 0.95, 0.08],
  [14.7, 3.0, 0.85, -0.06], [12.0, 9.0, 0.9, 0.05],
  [5.5, 10.2, 0.8, -0.04], [-7.5, 10.0, 0.85, 0.04],
  [-14.5, 5.5, 0.95, -0.06], [-15.0, -1.5, 0.75, 0.04]
].forEach(args => addPalm(...args));

// A sandy path crossing the open center of the island.
const path = new THREE.Mesh(
  new THREE.PlaneGeometry(2.0, 15.5),
  new THREE.MeshStandardMaterial({ color: 0xd8c28f, roughness: 1 })
);
path.rotation.x = -Math.PI / 2;
path.position.set(0, 0.87, 0.2);
world.add(path);

// Tiny original island shop: bright awning, counter and a basket display.
function addShop(x, z) {
  const shop = new THREE.Group();
  shop.position.set(x, 0.82, z);
  addBox(shop, 0, 0.72, 0, 2.3, 1.45, 1.55, 0xf4dfad);
  addBox(shop, 0, 1.52, 0, 2.55, 0.22, 1.78, 0x2e9e79);
  addBox(shop, 0, 1.68, 0.58, 2.55, 0.18, 0.42, 0xffd65c);
  addBox(shop, -0.55, 0.75, 0.79, 0.55, 0.55, 0.08, 0x6a4935);
  addBox(shop, 0.52, 0.78, 0.79, 0.58, 0.62, 0x9bd8df);
  addBox(shop, 0, 0.25, 1.02, 2.0, 0.28, 0.55, 0xb77a45);
  const fruitColors = [0xf06b4f, 0xf3c84e, 0x78b85b];
  for (let i = 0; i < 5; i++) {
    const fruit = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), makeMaterial(fruitColors[i % 3]));
    fruit.position.set(-0.7 + i * 0.34, 0.52, 1.18);
    shop.add(fruit);
  }
  world.add(shop);
}
addShop(-8.2, -5.1);

// A small service hut on the eastern side.
const hut = new THREE.Group();
hut.position.set(8.5, 0.82, 1.8);
addBox(hut, 0, 0.62, 0, 2.0, 1.2, 1.7, 0xf1e6c9);
addBox(hut, 0, 1.3, 0, 2.3, 0.28, 2.0, 0x345b57);
addBox(hut, 0, 0.48, 0.87, 0.75, 0.88, 0x4b6d67);
addBox(hut, 0, 0.12, 1.08, 1.25, 0.18, 0xc58b50);
world.add(hut);

// Little rest spots: tables and benches.
function addBench(x, z, rotation = 0) {
  const bench = new THREE.Group();
  bench.position.set(x, 0.82, z);
  bench.rotation.y = rotation;
  addBox(bench, 0, 0.35, 0, 1.35, 0.16, 0.42, 0xb77c4a);
  addBox(bench, 0, 0.66, -0.16, 1.35, 0.48, 0.13, 0x98623c);
  addBox(bench, -0.48, 0.15, 0, 0.12, 0.38, 0.12, 0x725039);
  addBox(bench, 0.48, 0.15, 0, 0.12, 0.38, 0.12, 0x725039);
  world.add(bench);
}
addBench(-4.8, -1.8, 0.25);
addBench(3.8, -3.6, -0.3);
addBench(5.0, 5.3, 0.2);
addBench(-7.0, 4.1, -0.2);

// A simple wooden pier reaches out toward the sea.
for (let i = 0; i < 5; i++) {
  addBox(world, 0, 0.26, 11.7 + i * 0.7, 2.4, 0.22, 0.68, 0xb88755);
}
for (const x of [-0.95, 0.95]) {
  for (let i = 0; i < 5; i++) addBox(world, x, -0.08, 11.7 + i * 0.7, 0.13, 0.72, 0.13, 0x79563b);
}

// Camera: a slightly elevated, isometric-like view of the whole island.
const target = new THREE.Vector3(0, 0.8, 0);
let orbit = { theta: Math.PI * 0.25, phi: 0.88, radius: 39 };
const initialOrbit = { ...orbit };
let dragging = false;
let lastPointer = { x: 0, y: 0 };
let paused = false;

function updateCamera() {
  const sinPhi = Math.sin(orbit.phi);
  camera.position.set(
    target.x + orbit.radius * sinPhi * Math.sin(orbit.theta),
    target.y + orbit.radius * Math.cos(orbit.phi),
    target.z + orbit.radius * sinPhi * Math.cos(orbit.theta)
  );
  camera.lookAt(target);
}
updateCamera();

renderer.domElement.addEventListener("pointerdown", event => {
  dragging = true;
  lastPointer = { x: event.clientX, y: event.clientY };
  renderer.domElement.setPointerCapture(event.pointerId);
});
renderer.domElement.addEventListener("pointermove", event => {
  if (!dragging) return;
  const dx = event.clientX - lastPointer.x;
  const dy = event.clientY - lastPointer.y;
  lastPointer = { x: event.clientX, y: event.clientY };
  orbit.theta -= dx * 0.006;
  orbit.phi = THREE.MathUtils.clamp(orbit.phi + dy * 0.004, 0.42, 1.35);
  updateCamera();
});
const stopDragging = () => { dragging = false; };
renderer.domElement.addEventListener("pointerup", stopDragging);
renderer.domElement.addEventListener("pointercancel", stopDragging);
renderer.domElement.addEventListener("wheel", event => {
  event.preventDefault();
  orbit.radius = THREE.MathUtils.clamp(orbit.radius + event.deltaY * 0.025, 24, 58);
  updateCamera();
}, { passive: false });

document.querySelector("#camera-reset").addEventListener("click", () => {
  orbit = { ...initialOrbit };
  updateCamera();
});
pauseButton.addEventListener("click", () => {
  paused = !paused;
  pauseButton.innerHTML = paused ? "▶<span>再開</span>" : "Ⅱ<span>一時停止</span>";
  noticeText.textContent = paused
    ? "時間を一時停止しています。"
    : "南国の島へようこそ。ここからMinaLifeが始まります。";
});
document.querySelector("#help-button").addEventListener("click", () => {
  helpPanel.hidden = !helpPanel.hidden;
});
document.querySelector("#help-close").addEventListener("click", () => {
  helpPanel.hidden = true;
});

function resize() {
  const width = root.clientWidth;
  const height = root.clientHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height, false);
}
window.addEventListener("resize", resize);
resize();

function animate() {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}
animate();

window.setTimeout(() => loading.classList.add("done"), 450);
window.setTimeout(() => loading.remove(), 1000);
