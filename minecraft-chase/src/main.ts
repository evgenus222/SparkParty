import * as THREE from 'three';
import './style.css';

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const root = $('#game');
const distanceEl = $('#distance');
const coinsEl = $('#coins');
const startScreen = $('#start-screen');
const pauseScreen = $('#pause-screen');
const overScreen = $('#gameover-screen');
const mobileControls = $('#mobile-controls');
const hint = $('#bottom-hint');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b7d0);
scene.fog = new THREE.Fog(0x91b7d0, 38, 125);
const camera = new THREE.PerspectiveCamera(57, innerWidth / innerHeight, 0.1, 220);
camera.position.set(0, 6.4, 12.2);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = false; // Disable dynamic shadows for smoother performance.
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9efff, 0x47546c, 2.15));
const sun = new THREE.DirectionalLight(0xffdfb1, 3.1);
sun.position.set(-14, 25, 12);
sun.castShadow = false;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const material = (color: number, roughness = 0.82, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const asphalt = material(0x293443);
const sidewalk = material(0x7d8996);
const lanePaint = material(0xf4e8c9);
const glowYellow = new THREE.MeshStandardMaterial({ color: 0xffc64b, emissive: 0xff8b18, emissiveIntensity: 1.4 });
const glowCyan = new THREE.MeshStandardMaterial({ color: 0x5ce8ff, emissive: 0x009dff, emissiveIntensity: 1.3 });

const road = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.34, 190), asphalt);
road.position.set(0, -0.2, -75);
road.receiveShadow = true;
scene.add(road);
for (const x of [-6.05, 6.05]) {
  const curb = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.5, 190), sidewalk);
  curb.position.set(x, 0.02, -75);
  curb.receiveShadow = true;
  scene.add(curb);
}
const laneMarks: THREE.Mesh[] = [];
for (let z = 10; z > -185; z -= 8) for (const x of [-1.9, 1.9]) {
  const mark = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 3.2), lanePaint);
  mark.position.set(x, 0, z);
  scene.add(mark);
  laneMarks.push(mark);
}

// A distant skyline gives the road a proper city silhouette.
const skyline = new THREE.Group();
for (let i = 0; i < 34; i++) {
  const side = i % 2 ? 1 : -1;
  const w = 3 + Math.random() * 3.5;
  const h = 12 + Math.random() * 30;
  const d = 5 + Math.random() * 5;
  const colors = [0x354a63, 0x52667d, 0x66788a, 0x39465b, 0x796c67];
  const building = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material(colors[i % colors.length]));
  body.position.y = h / 2;
  body.castShadow = false;
  building.add(body);
  const windowMat = new THREE.MeshStandardMaterial({ color: 0xffd88a, emissive: 0x8e571e, emissiveIntensity: 0.22 });
  for (let row = 1; row < h / 2.6; row++) {
    for (let col = -1; col <= 1; col++) {
      const windowMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.7, 0.045), windowMat);
      windowMesh.position.set(col * w / 3, row * 2.35, d / 2 + 0.03);
      building.add(windowMesh);
    }
  }
  building.position.set(side * (8.4 + Math.random() * 2.5), 0, -i * 10 - 8);
  skyline.add(building);
}
scene.add(skyline);
// Street-level details make the city feel populated without expensive shadow rendering.
const streetDetails = new THREE.Group();
for (let i = 0; i < 22; i++) {
  const side = i % 2 ? 1 : -1;
  const z = -i * 15 - 5;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 5.2, 6), material(0x263346));
  pole.position.set(side * 7.25, 2.6, z); streetDetails.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.09, 0.1), material(0x263346));
  arm.position.set(side * 6.85, 5.05, z); streetDetails.add(arm);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.13, 0.35), new THREE.MeshBasicMaterial({ color: 0xffd68a }));
  lamp.position.set(side * 6.45, 4.98, z); streetDetails.add(lamp);
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.5, 0.35), material(0x76513b));
  trunk.position.set(side * 8.4, 0.75, z - 6); streetDetails.add(trunk);
  const crown = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.8, 1.7), material(i % 3 ? 0x397d59 : 0x4c8a60));
  crown.position.set(side * 8.4, 2.15, z - 6); streetDetails.add(crown);
}
scene.add(streetDetails);

const box = (parent: THREE.Object3D, w: number, h: number, d: number, color: number,
  x: number, y: number, z: number, roughness = 0.82) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material(color, roughness));
  mesh.position.set(x, y, z);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  parent.add(mesh);
  return mesh;
};

function makeRunner() {
  const g = new THREE.Group();
  box(g, 0.78, 0.84, 0.4, 0x171b25, 0, 1.1, 0);
  box(g, 0.86, 0.92, 0.2, 0x8b7058, 0, 1.12, 0.2);
  for (let y = 0.77; y < 1.55; y += 0.22) box(g, 0.87, 0.035, 0.22, 0xcbb99c, 0, y, 0.31);
  for (const x of [-0.22, 0.22]) box(g, 0.035, 0.86, 0.2, 0x3c3028, x, 1.12, 0.32);
  box(g, 0.58, 0.6, 0.54, 0xd49b78, 0, 1.86, 0);
  box(g, 0.61, 0.17, 0.56, 0x76513b, 0, 2.13, 0);
  box(g, 0.62, 0.17, 0.56, 0x76513b, 0, 1.59, 0);
  box(g, 0.09, 0.1, 0.04, 0x171717, -0.14, 1.92, 0.28);
  box(g, 0.09, 0.1, 0.04, 0x171717, 0.14, 1.92, 0.28);
  box(g, 0.08, 0.05, 0.04, 0x36231e, 0, 1.74, 0.3);
  const legs: THREE.Group[] = [];
  const arms: THREE.Group[] = [];
  for (const x of [-0.22, 0.22]) {
    const leg = new THREE.Group();
    box(leg, 0.24, 0.62, 0.27, 0x242b3b, 0, -0.28, 0);
    box(leg, 0.29, 0.17, 0.42, 0x151923, 0, -0.55, 0.08);
    leg.position.set(x, 0.65, 0);
    g.add(leg); legs.push(leg);
    const arm = new THREE.Group();
    box(arm, 0.22, 0.66, 0.25, 0x8b7058, 0, -0.31, 0);
    arm.position.set(x * 2.25, 1.48, 0);
    g.add(arm); arms.push(arm);
  }
  g.userData.legs = legs;
  g.userData.arms = arms;
  return g;
}
const player = makeRunner();
player.position.set(0, 0, 3.3);
scene.add(player);

function makeOfficer() {
  const g = new THREE.Group();
  box(g, 1.02, 1.12, 0.56, 0x263e63, 0, 1.08, 0);
  box(g, 0.68, 0.64, 0.6, 0xd3a17e, 0, 1.88, 0);
  box(g, 0.76, 0.22, 0.66, 0x172b4b, 0, 2.2, 0);
  box(g, 0.2, 0.15, 0.2, 0x172b4b, 0, 2.48, 0);
  box(g, 0.11, 0.09, 0.04, 0x161616, -0.17, 1.93, 0.31);
  box(g, 0.11, 0.09, 0.04, 0x161616, 0.17, 1.93, 0.31);
  box(g, 0.18, 0.2, 0.04, 0xffd34d, 0.25, 1.4, 0.3);
  // A deliberately oversized belly makes the pursuer readable at a glance.
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.64, 10, 8), material(0x263e63));
  belly.scale.set(1.05, 0.78, 0.62);
  belly.position.set(0, 0.95, 0.25);
  belly.castShadow = false;
  g.add(belly);
  return g;
}
const police = makeOfficer();
police.position.set(0, 0, 6.2);
scene.add(police);

type ObstacleKind = 'barrier' | 'crate' | 'car' | 'bus' | 'hole' | 'creeper' | 'energy' | 'mafia' | 'fallen';
type Obstacle = { mesh: THREE.Group; lane: number; z: number; kind: ObstacleKind; checked: boolean };
const obstacles: Obstacle[] = [];
const laneX = [-3.65, 0, 3.65];
let lane = 1;
let running = false;
let paused = false;
let score = 0;
let energy = 0;
let speed = 19;
let jump = 0;
let sliding = 0;
let policePressure = 0;
let spawnTimer = 0.55;
let jetTimer = 13;
let mafiaTimer = 0;
let eventTextTimer = 0;
let shake = 0;
let lastTime = performance.now();
let soundOn = true;
let audio: AudioContext | null = null;
const jets: { mesh: THREE.Group; x: number; z: number; direction: number; checked: boolean; bombed: boolean }[] = [];
type Bomb = { mesh: THREE.Group; x: number; z: number; y: number; vy: number; landed: boolean; fuse: number };
const bombs: Bomb[] = [];

function showEvent(message: string) {
  hint.textContent = message;
  eventTextTimer = 2.5;
}
function beep(frequency = 540, duration = 0.08) {
  if (!soundOn) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = frequency;
    oscillator.type = 'triangle';
    gain.gain.setValueAtTime(0.045, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
    oscillator.connect(gain); gain.connect(audio.destination);
    oscillator.start(); oscillator.stop(audio.currentTime + duration);
  } catch { /* Audio is optional; gameplay must continue if the browser blocks it. */ }
}

function makeEnergyBottle() {
  const g = new THREE.Group();
  const glass = new THREE.MeshStandardMaterial({ color: 0x65e7f2, roughness: 0.22, metalness: 0.18, transparent: true, opacity: 0.88, emissive: 0x087d9b, emissiveIntensity: 0.7 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.78, 8), glass);
  body.position.y = 0.52; g.add(body);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.2, 8), glass);
  neck.position.y = 1.0; g.add(neck);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.12, 8), material(0xffc64b, 0.35, 0.2));
  cap.position.y = 1.16; g.add(cap);
  const label = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.24, 0.025), new THREE.MeshStandardMaterial({ color: 0xffd44f, emissive: 0x9b5800, emissiveIntensity: 0.45 }));
  label.position.set(0, 0.55, 0.225); g.add(label);
  const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.19, 4), material(0x263044));
  bolt.rotation.z = Math.PI; bolt.position.set(0, 0.55, 0.25); g.add(bolt);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.035, 6, 20), glowCyan);
  halo.rotation.x = Math.PI / 2; halo.position.y = 0.58; g.add(halo);
  return g;
}

function makeCar(color: number, mafia = false) {
  const g = new THREE.Group();
  box(g, mafia ? 2.05 : 1.9, 0.72, 3.35, color, 0, 0.66, 0);
  box(g, 1.48, 0.68, 1.62, mafia ? 0x151b27 : 0x9bd5e6, 0, 1.31, -0.18);
  for (const x of [-0.72, 0.72]) for (const z of [-1.05, 1.05]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 10), material(0x11151c));
    wheel.rotation.z = Math.PI / 2; wheel.position.set(x, 0.35, z); g.add(wheel);
  }
  if (mafia) {
    for (const x of [-0.48, 0.48]) {
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.28), material(0xd4a17d));
      head.position.set(x, 1.28, 0.45); g.add(head);
      box(g, 0.38, 0.15, 0.34, 0x11131b, x, 1.47, 0.45);
    }
    const grille = box(g, 1.2, 0.18, 0.05, 0x080b10, 0, 0.55, 1.69);
    grille.material = new THREE.MeshStandardMaterial({ color: 0x080b10, metalness: 0.8 });
  }
  return g;
}

function makeDumpTruck() {
  const g = new THREE.Group();
  box(g,1.95,0.88,1.65,0xe2a52d,0,0.95,1.02);
  box(g,1.48,0.62,1.2,0x8bc4d8,0,1.58,1.08);
  box(g,2.12,1.25,2.75,0xb8792e,0,1.45,-1.05);
  box(g,2.18,0.16,2.82,0xe2a52d,0,2.12,-1.05);
  box(g,0.12,1.12,2.7,0xf0bd50,-1.02,1.48,-1.05);
  box(g,0.12,1.12,2.7,0xf0bd50,1.02,1.48,-1.05);
  for(let i=0;i<7;i++){const stone=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.28,0.48),material(i%2?0x777d82:0x96928a));stone.position.set(-0.65+(i%3)*0.62,2.18,-1.7+Math.floor(i/3)*0.58);g.add(stone);}
  for(const x of [-0.88,0.88])for(const z of [-1.72,-0.15,1.52]){
    const wheel=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,0.2,10),material(0x171b22));wheel.rotation.z=Math.PI/2;wheel.position.set(x,0.43,z);g.add(wheel);
  }
  return g;
}
function makeFallenBuilding() {
  const g=new THREE.Group();
  const slab=new THREE.Mesh(new THREE.BoxGeometry(2.9,0.72,4),material(0x78818b));slab.position.set(0,0.62,0);slab.rotation.z=-0.24;slab.rotation.x=0.12;g.add(slab);
  const facade=new THREE.Mesh(new THREE.BoxGeometry(2.65,1.35,0.34),material(0x52677a));facade.position.set(0,0.55,1.45);facade.rotation.z=-0.22;g.add(facade);
  for(let i=0;i<9;i++){const size=0.35+Math.random()*0.48;const debris=new THREE.Mesh(new THREE.BoxGeometry(size,size,size),material([0x8a8f92,0x6d7780,0xb28b61][i%3]));debris.position.set((Math.random()-0.5)*2.5,0.22+Math.random()*0.38,(Math.random()-0.5)*3.2);debris.rotation.set(Math.random()*0.5,Math.random()*0.8,Math.random()*0.8);g.add(debris);}
  return g;
}

function makeCreeper() {
  const g = new THREE.Group();
  box(g, 0.9, 1.15, 0.65, 0x42a95e, 0, 1.1, 0);
  box(g, 0.72, 0.72, 0.7, 0x55c46b, 0, 2.0, 0);
  for (const x of [-0.18, 0.18]) box(g, 0.12, 0.14, 0.04, 0x17251e, x, 2.08, 0.36);
  box(g, 0.12, 0.24, 0.04, 0x17251e, 0, 1.87, 0.37);
  return g;
}

function spawn(kind?: ObstacleKind, forcedLane?: number) {
  const kinds: ObstacleKind[] = ['barrier', 'crate', 'car', 'bus', 'hole', 'creeper', 'energy'];
  const k = kind ?? kinds[Math.floor(Math.random() * kinds.length)];
  const laneIndex = forcedLane ?? Math.floor(Math.random() * 3);
  const g = new THREE.Group();
  if (k === 'barrier') {
    box(g, 2.25, 0.78, 0.56, 0xf0ad37, 0, 0.4, 0);
    box(g, 2.25, 0.15, 0.58, 0xf3eee1, 0, 0.84, 0);
    for (let x = -0.8; x <= 0.8; x += 0.8) box(g, 0.18, 0.4, 0.62, 0x263344, x, 0.42, 0);
  } else if (k === 'crate') {
    box(g, 1.28, 1.28, 1.28, 0x9a633c, 0, 0.64, 0);
    box(g, 1.32, 0.12, 1.32, 0xd19a5e, 0, 0.64, 0);
    box(g, 0.14, 1.3, 1.34, 0x71472e, 0, 0.64, 0);
  } else if (k === 'car') {
    const car = makeCar(0xb83f4b); g.add(car);
  } else if (k === 'bus') {
    g.add(makeDumpTruck());
  } else if (k === 'fallen') {
    g.add(makeFallenBuilding());
  } else if (k === 'hole') {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 2.3), material(0xe4a43d));
    rim.position.y = 0.02; g.add(rim);
    const darkPit = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.08, 1.95), material(0x090d16));
    darkPit.position.y = 0.035; g.add(darkPit);
    for (let x = -0.8; x <= 0.8; x += 0.8) box(g, 0.1, 0.22, 2.25, 0xf1c15d, x, 0.1, 0);
  } else if (k === 'creeper') {
    g.add(makeCreeper());
  } else if (k === 'energy') {
    g.add(makeEnergyBottle());
  } else if (k === 'mafia') {
    g.add(makeCar(0x11151e, true));
  }
  g.position.set(laneX[laneIndex], 0, -82);
  scene.add(g);
  obstacles.push({ mesh: g, lane: laneIndex, z: -82, kind: k, checked: false });
}

function makeBomb() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.62, 8), material(0x263344, 0.48, 0.35));
  body.rotation.z = Math.PI / 2; g.add(body);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.28, 8), material(0x53677c));
  tip.rotation.z = -Math.PI / 2; tip.position.x = 0.42; g.add(tip);
  return g;
}
function dropBomb(x: number) {
  const mesh = makeBomb(); mesh.position.set(x, 7.2, -13); scene.add(mesh);
  bombs.push({ mesh, x, z: -13, y: 7.2, vy: 0, landed: false, fuse: 1.25 });
  showEvent('БОМБАРДИРОВКА! СМОТРИ ПОД НОГИ!'); beep(250, 0.12);
}
function makeJet() {
  const g = new THREE.Group();
  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 4.8), material(0x65788e, 0.55, 0.45));
  g.add(fuselage);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.39, 1.7, 4), material(0x9eafbf, 0.45, 0.4));
  nose.rotation.x = -Math.PI / 2; nose.position.z = -3.1; g.add(nose);
  const wings = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.16, 1.45), material(0x4c6076, 0.5, 0.35));
  wings.position.z = 0.15; g.add(wings);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.8), material(0x4c6076));
  tail.position.set(0, 0.2, 1.75); g.add(tail);
  for (const x of [-0.24, 0.24]) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.8, 8), new THREE.MeshBasicMaterial({ color: 0x69dfff }));
    flame.rotation.x = Math.PI / 2; flame.position.set(x, 0, 2.7); g.add(flame);
  }
  return g;
}
function spawnJet() {
  const jet = makeJet();
  jet.position.set(-18, 8.5, -17);
  jet.rotation.y = Math.PI / 2;
  scene.add(jet);
  jets.push({ mesh: jet, x: -18, z: -17, direction: 1, checked: false, bombed: false });
  showEvent('ВНИМАНИЕ! ВОЗДУШНЫЙ ТРАФИК. ПРИГНИСЬ!');
  beep(330, 0.18);
}

function clearWorld() {
  for (const obstacle of obstacles) scene.remove(obstacle.mesh);
  obstacles.length = 0;
  for (const jet of jets) scene.remove(jet.mesh);
  jets.length = 0;
  for (const bomb of bombs) scene.remove(bomb.mesh);
  bombs.length = 0;
}
function updateHud() {
  distanceEl.textContent = Math.floor(score) + ' м';
  coinsEl.textContent = String(energy);
}
function begin() {
  clearWorld();
  lane = 1; score = 0; energy = 0; speed = 19; jump = 0; sliding = 0;
  policePressure = 0; spawnTimer = 0.5; jetTimer = 11; mafiaTimer = 0;
  player.position.set(0, 0, 3.3); player.scale.set(1, 1, 1);
  police.position.set(0, 0, 6.2);
  running = true; paused = false;
  startScreen.classList.add('hidden');
  pauseScreen.classList.add('hidden');
  overScreen.classList.add('hidden');
  mobileControls.classList.add('visible');
  hint.textContent = 'СОБИРАЙ ЭНЕРГЕТИКИ. НЕ СОБИРАЙ БАМПЕРЫ.';
  lastTime = performance.now();
  updateHud();
}
function finish() {
  running = false;
  mobileControls.classList.remove('visible');
  $('#final-distance').textContent = Math.floor(score) + ' м';
  $('#final-coins').textContent = String(energy);
  overScreen.classList.remove('hidden');
  beep(145, 0.32);
}
function move(direction: number) {
  if (!running || paused) return;
  lane = Math.max(0, Math.min(2, lane + direction));
}
function doJump() { if (running && !paused && jump <= 0 && sliding <= 0) jump = 0.86; }
function doSlide() { if (running && !paused && jump <= 0) sliding = 0.78; }
function action(name: string) {
  if (name === 'left') move(-1);
  if (name === 'right') move(1);
  if (name === 'jump') doJump();
  if (name === 'slide') doSlide();
}
function togglePause() {
  if (!running) return;
  paused = !paused;
  pauseScreen.classList.toggle('hidden', !paused);
  mobileControls.classList.toggle('visible', !paused);
  if (!paused) lastTime = performance.now();
}
addEventListener('keydown', e => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') move(-1);
  if (e.code === 'ArrowRight' || e.code === 'KeyD') move(1);
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') doJump();
  if (e.code === 'ArrowDown' || e.code === 'KeyS') doSlide();
  if (e.code === 'Escape') togglePause();
});
document.querySelectorAll<HTMLButtonElement>('[data-action]').forEach(button => {
  button.addEventListener('pointerdown', e => { e.preventDefault(); action(button.dataset.action ?? ''); });
});
let touchX = 0, touchY = 0;
renderer.domElement.addEventListener('touchstart', e => {
  touchX = e.changedTouches[0].clientX; touchY = e.changedTouches[0].clientY;
}, { passive: true });
renderer.domElement.addEventListener('touchend', e => {
  const dx = e.changedTouches[0].clientX - touchX;
  const dy = e.changedTouches[0].clientY - touchY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 28) {
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1);
    else if (dy < 0) doJump(); else doSlide();
  }
}, { passive: true });
$('#start').addEventListener('click', begin);
$('#restart').addEventListener('click', begin);
$('#resume').addEventListener('click', togglePause);
$('#sound').addEventListener('click', e => {
  soundOn = !soundOn;
  (e.currentTarget as HTMLElement).textContent = soundOn ? '♫' : '♪̸';
});

function animate(now: number) {
  requestAnimationFrame(animate);
  const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.04);
  lastTime = now;
  const time = now * 0.001;

  if (running && !paused) {
    score += dt * speed * 0.42;
    speed = Math.min(36, 19 + score / 145);
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      // Keep at least one escape lane: no multi-lane wall spawns.
      const roll = Math.random();
      let kind: ObstacleKind;
      if (score > 95 && roll < 0.16) kind = 'mafia';
      else if (roll < 0.22) kind = 'energy';
      else if (roll < 0.35) kind = 'bus';
      else if (roll < 0.48) kind = 'creeper';
      else if (roll < 0.61) kind = 'hole';
      else if (roll < 0.75) kind = 'barrier';
      else if (roll < 0.86) kind = 'crate';
      else if (roll < 0.94) kind = 'fallen';
      else kind = 'car';
      spawn(kind);
      spawnTimer = Math.max(0.62, 1.28 - (speed - 19) * 0.025) + Math.random() * 0.28;
    }

    if (score > 45) {
      jetTimer -= dt;
      if (jetTimer <= 0) { spawnJet(); jetTimer = 25 + Math.random() * 13; }
    }
    if (score > 95) {
      mafiaTimer -= dt;
      if (mafiaTimer <= 0) {
        showEvent('МАФИЯ: «ГДЕ НАШИ 64 АЛМАЗА?!»');
        spawn('mafia', Math.floor(Math.random() * 3));
        mafiaTimer = 12 + Math.random() * 8;
      }
    }

    for (const mark of laneMarks) {
      mark.position.z += speed * dt;
      if (mark.position.z > 13) mark.position.z -= 200;
    }
    for (const building of skyline.children) {
      building.position.z += speed * dt * 0.7;
      if (building.position.z > 18) building.position.z -= 340;
    }
    for (const detail of streetDetails.children) {
      detail.position.z += speed * dt * 0.82;
      if (detail.position.z > 16) detail.position.z -= 330;
    }

    player.position.x = THREE.MathUtils.damp(player.position.x, laneX[lane], 13, dt);
    jump = Math.max(0, jump - dt);
    sliding = Math.max(0, sliding - dt);
    player.position.y = jump > 0 ? Math.sin((0.86 - jump) / 0.86 * Math.PI) * 2.05 : 0;
    player.scale.y = sliding > 0 ? 0.48 : 1;
    player.rotation.z = THREE.MathUtils.damp(player.rotation.z, (laneX[lane] - player.position.x) * -0.045, 9, dt);
    const legs = player.userData.legs as THREE.Group[];
    const arms = player.userData.arms as THREE.Group[];
    for (let i = 0; i < legs.length; i++) {
      legs[i].rotation.x = Math.sin(time * 13 + i * Math.PI) * (sliding > 0 ? 0.12 : 0.72);
      arms[i].rotation.x = Math.sin(time * 13 + i * Math.PI + Math.PI) * 0.62;
    }

    police.position.x = THREE.MathUtils.damp(police.position.x, player.position.x, 3.2, dt);
    police.position.z = THREE.MathUtils.damp(police.position.z, 5.65 + Math.sin(time * 2) * 0.12 - policePressure * 0.35, 2.2, dt);
    police.rotation.z = Math.sin(time * 9) * 0.035;

    for (let i = bombs.length - 1; i >= 0; i--) {
      const bomb = bombs[i];
      if (!bomb.landed) {
        bomb.vy -= 17 * dt; bomb.y += bomb.vy * dt; bomb.z += speed * dt * 0.22;
        bomb.mesh.position.set(bomb.x, Math.max(0.28, bomb.y), bomb.z); bomb.mesh.rotation.z += dt * 2.2;
        if (bomb.y <= 0.28) { bomb.y = 0.28; bomb.landed = true; bomb.fuse = 1.25; showEvent('БОМБА НА ДОРОГЕ! ОБЪЕЗЖАЙ!'); }
      } else {
        bomb.fuse -= dt; bomb.z += speed * dt; bomb.mesh.position.z = bomb.z; bomb.mesh.rotation.y += dt * 2.5;
        if (Math.abs(player.position.x - bomb.x) < 1.55 && Math.abs(player.position.z - bomb.z) < 1.65 && jump < 0.2) {
          scene.remove(bomb.mesh); bombs.splice(i, 1); showEvent('БА-БАХ! ТЫ ПОПАЛ ПОД БОМБУ.'); finish(); break;
        }
        if (bomb.fuse <= 0 || bomb.z > 15) { scene.remove(bomb.mesh); bombs.splice(i, 1); }
      }
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const obstacle = obstacles[i];
      obstacle.z += speed * dt;
      obstacle.mesh.position.z = obstacle.z;
      if (obstacle.kind === 'creeper' && !obstacle.mesh.userData.exploded && obstacle.z > 1.55) {
        obstacle.mesh.userData.exploded = true;
        const blast = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), new THREE.MeshBasicMaterial({ color: 0x9cff72, transparent: true, opacity: 0.65, wireframe: true }));
        blast.position.set(obstacle.mesh.position.x, 1.1, obstacle.z); blast.scale.setScalar(2.0); scene.add(blast);
        window.setTimeout(() => scene.remove(blast), 240);
        showEvent('КРИПЕР ВЗОРВАЛСЯ!'); beep(95, 0.28); shake = 0.38;
        const inBlast = Math.abs(player.position.x - obstacle.mesh.position.x) < 1.85 && Math.abs(player.position.z - obstacle.z) < 2.25 && player.position.y < 0.72;
        if (inBlast) { finish(); break; }
        scene.remove(obstacle.mesh); obstacles.splice(i, 1); continue;
      }
      if (obstacle.kind === 'energy') {
        obstacle.mesh.rotation.y += dt * 2.6;
        obstacle.mesh.position.y = 0.15 + Math.sin(time * 4 + obstacle.z) * 0.12;
      }
      const dx = Math.abs(player.position.x - obstacle.mesh.position.x);
      const dz = Math.abs(player.position.z - obstacle.z);
      const hitX = dx < (obstacle.kind === 'bus' ? 1.85 : obstacle.kind === 'fallen' ? 1.6 : obstacle.kind === 'hole' ? 1.55 : 1.25);
      const hitZ = dz < (obstacle.kind === 'bus' ? 2.25 : obstacle.kind === 'fallen' ? 2.0 : obstacle.kind === 'car' || obstacle.kind === 'mafia' ? 1.85 : 1.15);
      if (!obstacle.checked && hitX && hitZ) {
        obstacle.checked = true;
        if (obstacle.kind === 'energy') {
          energy++; showEvent('ЭНЕРГИЯ +1. ПОГНАЛИ!'); beep(760, 0.1);
          scene.remove(obstacle.mesh); obstacles.splice(i, 1); continue;
        }
        const jumped = jump > 0.28 && player.position.y > 0.75;
        const slid = sliding > 0.2;
        const cleared = (obstacle.kind === 'barrier' || obstacle.kind === 'crate' || obstacle.kind === 'hole' || obstacle.kind === 'creeper') ? jumped : obstacle.kind === 'bus' ? slid : false;
        if (!cleared) { shake = 0.38; showEvent('СТОЛКНОВЕНИЕ! ЗАБЕГ ОКОНЧЕН.'); beep(120, 0.3); finish(); break; }
      }
      if (obstacle.z > 14) {
        scene.remove(obstacle.mesh);
        obstacles.splice(i, 1);
      }
    }

    for (let i = jets.length - 1; i >= 0; i--) {
      const jet = jets[i];
      jet.x += 24 * dt;
      jet.mesh.position.x = jet.x;
      jet.mesh.position.z = jet.z + Math.sin(time * 4) * 0.25;
      jet.mesh.rotation.z = Math.sin(time * 5) * 0.035;
      if (!jet.bombed && jet.x > -11) { jet.bombed = true; dropBomb(laneX[Math.floor(Math.random() * 3)]); dropBomb(laneX[Math.floor(Math.random() * 3)]); }
      if (!jet.checked && jet.x > laneX[lane] - 2 && jet.x < laneX[lane] + 2) {
        jet.checked = true;
        if (jump < 0.1 && sliding < 0.1) {
          policePressure += 0.28;
          showEvent('ИСТРЕБИТЕЛЬ ПРОЛЕТЕЛ СЛИШКОМ НИЗКО!');
          shake = 0.16;
        }
      }
      if (jet.x > 20) {
        scene.remove(jet.mesh);
        jets.splice(i, 1);
      }
    }

    policePressure = Math.max(0, policePressure - dt * 0.11);
    if (policePressure >= 1.85) finish();
    if (eventTextTimer > 0) {
      eventTextTimer -= dt;
      if (eventTextTimer <= 0) hint.textContent = 'СОБИРАЙ ЭНЕРГЕТИКИ. НЕ СОБИРАЙ БАМПЕРЫ.';
    }
    updateHud();
  }

  if (!running || paused) player.position.y = Math.sin(time * 3) * 0.025;
  shake = Math.max(0, shake - dt);
  const shakeX = shake > 0 ? (Math.random() - 0.5) * shake * 1.5 : 0;
  camera.position.x = THREE.MathUtils.damp(camera.position.x, player.position.x * 0.18 + shakeX, 2.5, dt || 0.016);
  camera.lookAt(player.position.x * 0.15, 1.35, -5);
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
});
