import * as THREE from 'three';
import './style.css';

const root = document.querySelector<HTMLDivElement>('#game')!;
const distanceEl = document.querySelector<HTMLElement>('#distance')!;
const coinsEl = document.querySelector<HTMLElement>('#coins')!;
const startScreen = document.querySelector<HTMLElement>('#start-screen')!;
const pauseScreen = document.querySelector<HTMLElement>('#pause-screen')!;
const overScreen = document.querySelector<HTMLElement>('#gameover-screen')!;
const mobileControls = document.querySelector<HTMLElement>('#mobile-controls')!;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ac4dc);
scene.fog = new THREE.Fog(0x9ac4dc, 30, 105);
const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 180);
camera.position.set(0, 6.2, 11.5);
camera.lookAt(0, 1.4, -5);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9edff, 0x536078, 2.0));
const sun = new THREE.DirectionalLight(0xffe0b0, 3.2);
sun.position.set(-12, 24, 12);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const mat = (color: number, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness });
const asphalt = mat(0x343b49), sidewalk = mat(0x777e89), white = mat(0xf1f0df);
const road = new THREE.Mesh(new THREE.BoxGeometry(11, 0.3, 150), asphalt);
road.position.set(0, -0.18, -55); road.receiveShadow = true; scene.add(road);
for (const x of [-5.7, 5.7]) {
  const curb = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 150), sidewalk);
  curb.position.set(x, 0.05, -55); curb.receiveShadow = true; scene.add(curb);
}
const laneMarks: THREE.Mesh[] = [];
for (let z = 8; z > -145; z -= 8) for (const x of [-1.85, 1.85]) {
  const mark = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 3.1), white);
  mark.position.set(x, -0.015, z); scene.add(mark); laneMarks.push(mark);
}
const buildingMats = [0x52667d,0x687a8e,0x394b65,0x8c7669,0x4c5c6e].map(c=>mat(c));
const buildings: THREE.Group[] = [];
for (let side of [-1,1]) for (let i=0;i<18;i++) {
  const g = new THREE.Group();
  const w = 3 + Math.random()*3, h = 7 + Math.random()*19, d = 5 + Math.random()*5;
  const body = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), buildingMats[Math.floor(Math.random()*buildingMats.length)]);
  body.position.y=h/2; body.castShadow=true; body.receiveShadow=true; g.add(body);
  const rows = Math.floor(h/2.5);
  for(let y=1;y<rows;y++) for(let x=-1;x<=1;x++) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.48,0.7,0.04), mat(Math.random()>.35?0xffd98a:0x9ed9ed,0.35));
    win.position.set(x*w/3,y*2.35, d/2+0.025); g.add(win);
  }
  g.position.set(side*(8.4+Math.random()*1.8),0,-i*9-8); scene.add(g); buildings.push(g);
}
const block = (w:number,h:number,d:number,color:number,x:number,y:number,z:number,parent:THREE.Object3D) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
};

function makeRunner(): THREE.Group {
  const g = new THREE.Group();
  const skin=0xd49b78, dark=0x20232b, plaid=0x8c7057, cream=0xc9b89d;
  block(0.72,0.82,0.38,0x171b25,0,1.08,0,g);
  block(0.82,0.9,0.18,plaid,0,1.12,0.2,g);
  for(let y=0.78;y<1.53;y+=0.22) block(0.84,0.035,0.19,cream,0,y,0.3,g);
  for(let x of [-0.2,0.2]) block(0.035,0.86,0.2,0x3b3028,x,1.12,0.31,g);
  block(0.56,0.58,0.52,skin,0,1.83,0,g);
  block(0.59,0.16,0.54,0x76513b,0,2.13,0,g);
  block(0.6,0.18,0.56,0x76513b,0,1.59,0,g);
  block(0.09,0.1,0.035,0x171717,-0.14,1.9,0.27,g);
  block(0.09,0.1,0.035,0x171717,0.14,1.9,0.27,g);
  block(0.08,0.055,0.04,0x36231e,0,1.74,0.29,g);
  for(let x of [-0.22,0.22]) {
    const leg=block(0.24,0.64,0.27,0x242b3b,x,0.37,0,g);
    leg.userData.baseY=0.37;
    block(0.28,0.17,0.42,0x151923,x,0.09,0.07,g);
    const arm=block(0.22,0.7,0.25,plaid,x*2,1.12,0,g);
    arm.userData.side=x;
  }
  return g;
}
const player=makeRunner(); player.position.set(0,0,3.3); scene.add(player);
const police=new THREE.Group();
block(0.85,0.95,0.48,0x263e63,0,1.05,0,police);
block(0.6,0.58,0.55,0xd3a17e,0,1.82,0,police);
block(0.64,0.2,0.6,0x172b4b,0,2.17,0,police);
block(0.18,0.16,0.18,0x172b4b,0,2.48,0,police);
block(0.1,0.09,0.04,0x161616,-0.15,1.88,0.29,police);
block(0.1,0.09,0.04,0x161616,0.15,1.88,0.29,police);
const badge=block(0.16,0.2,0.035,0xffd34d,0.24,1.35,0.25,police);
police.position.set(0,0,6.1); scene.add(police);

type Obstacle={mesh:THREE.Group,x:number,z:number,kind:'barrier'|'crate'|'car'|'coin',passed:boolean};
const obstacles:Obstacle[]=[];
const laneX=[-3.5,0,3.5];
let lane=1, running=false, paused=false, gameOver=false, score=0, coins=0, speed=19;
let jump=0, sliding=0, policeCatch=0, spawnTimer=0, lastTime=0;
const clock=new THREE.Clock();
function spawn(kind?:Obstacle['kind']) {
  const k=kind??(['barrier','crate','car','coin'][Math.floor(Math.random()*4)] as Obstacle['kind']);
  const x=laneX[Math.floor(Math.random()*3)];
  const g=new THREE.Group();
  if(k==='barrier') { block(2.2,0.85,0.55,0xf0b43d,0,0.43,0,g); block(2.2,0.16,0.57,0xe9e9df,0,0.83,0,g); }
  if(k==='crate') { block(1.25,1.25,1.25,0x9a633c,0,0.63,0,g); block(1.28,0.12,1.28,0xd19a5e,0,0.63,0,g); }
  if(k==='car') { block(1.8,0.72,3.2,0xb83f4b,0,0.65,0,g); block(1.48,0.62,1.5,0x9ed2df,0,1.25,-0.25,g); }
  if(k==='coin') { const c=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.12,8,16),mat(0xffd34d,0.3)); c.position.y=1.15; g.add(c); }
  g.position.set(x,0,-75); scene.add(g); obstacles.push({mesh:g,x,z:-75,kind:k,passed:false});
}
function clearWorld() { for(const o of obstacles) scene.remove(o.mesh); obstacles.length=0; }
function updateHud() { distanceEl.textContent=Math.floor(score)+' м'; coinsEl.textContent=String(coins); }
function begin() {
  clearWorld(); lane=1; score=0; coins=0; speed=19; jump=0; sliding=0; policeCatch=0; spawnTimer=0.5;
  player.position.set(0,0,3.3); player.scale.set(1,1,1); police.position.set(0,0,6.1);
  gameOver=false; paused=false; running=true;
  startScreen.classList.add('hidden'); pauseScreen.classList.add('hidden'); overScreen.classList.add('hidden');
  mobileControls.classList.add('visible'); clock.getDelta(); lastTime=performance.now(); updateHud();
}
function finish() {
  running=false; gameOver=true; mobileControls.classList.remove('visible');
  document.querySelector('#final-distance')!.textContent=Math.floor(score)+' м';
  document.querySelector('#final-coins')!.textContent=String(coins);
  overScreen.classList.remove('hidden');
}
function move(dir:number) { if(!running||paused)return; lane=Math.max(0,Math.min(2,lane+dir)); }
function doJump(){if(running&&!paused&&jump<=0&&sliding<=0)jump=0.82;}
function doSlide(){if(running&&!paused&&jump<=0)sliding=0.72;}
function action(a:string){if(a==='left')move(-1);if(a==='right')move(1);if(a==='jump')doJump();if(a==='slide')doSlide();}
addEventListener('keydown',e=>{
  if(e.code==='ArrowLeft'||e.code==='KeyA')move(-1);
  if(e.code==='ArrowRight'||e.code==='KeyD')move(1);
  if(e.code==='Space'||e.code==='ArrowUp')doJump();
  if(e.code==='ArrowDown'||e.code==='KeyS')doSlide();
  if(e.code==='Escape'&&running){paused=!paused;pauseScreen.classList.toggle('hidden',!paused);mobileControls.classList.toggle('visible',!paused);}
});
document.querySelectorAll<HTMLButtonElement>('[data-action]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();action(b.dataset.action??'');}));
let touchX=0,touchY=0;
renderer.domElement.addEventListener('touchstart',e=>{touchX=e.changedTouches[0].clientX;touchY=e.changedTouches[0].clientY;},{passive:true});
renderer.domElement.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;if(Math.max(Math.abs(dx),Math.abs(dy))>28){if(Math.abs(dx)>Math.abs(dy))move(dx>0?1:-1);else if(dy<0)doJump();else doSlide();}},{passive:true});
document.querySelector('#start')!.addEventListener('click',begin);
document.querySelector('#restart')!.addEventListener('click',begin);
document.querySelector('#resume')!.addEventListener('click',()=>{paused=false;pauseScreen.classList.add('hidden');mobileControls.classList.add('visible');lastTime=performance.now();});
let soundOn=true;
document.querySelector('#sound')!.addEventListener('click',e=>{soundOn=!soundOn;(e.currentTarget as HTMLElement).textContent=soundOn?'♫':'♪̸';});

function animate(now:number) {
  requestAnimationFrame(animate);
  const dt=Math.min((now-lastTime)/1000,0.04); lastTime=now;
  const t=now*0.001;
  if(running&&!paused){
    score+=dt*speed*0.42; speed=Math.min(34,19+score/180);
    spawnTimer-=dt;
    if(spawnTimer<=0){spawn();spawnTimer=Math.max(0.48,1.2-(speed-19)*0.025)+Math.random()*0.32;}
    for(const mark of laneMarks){mark.position.z+=speed*dt;if(mark.position.z>12)mark.position.z-=152;}
    for(const b of buildings){b.position.z+=speed*dt*0.72;if(b.position.z>16)b.position.z-=162;}
    player.position.x=THREE.MathUtils.damp(player.position.x,laneX[lane],12,dt);
    jump=Math.max(0,jump-dt); sliding=Math.max(0,sliding-dt);
    player.position.y=jump>0?Math.sin((0.82-jump)/0.82*Math.PI)*2.1:0;
    player.scale.y=sliding>0?0.48:1;
    player.rotation.z=THREE.MathUtils.damp(player.rotation.z,(laneX[lane]-player.position.x)*-0.045,9,dt);
    police.position.x=THREE.MathUtils.damp(police.position.x,player.position.x,3,dt);
    police.position.z=THREE.MathUtils.damp(police.position.z,5.6+Math.sin(t*2)*0.12,2,dt);
    for(let i=obstacles.length-1;i>=0;i--){
      const o=obstacles[i]; o.z+=speed*dt; o.mesh.position.z=o.z;
      if(o.kind==='coin')o.mesh.rotation.y+=dt*3;
      if(!o.passed&&o.z>2.8){
        o.passed=true;
        const sameLane=Math.abs(o.x-player.position.x)<1.45;
        if(o.kind==='coin'){if(sameLane){coins++;scene.remove(o.mesh);obstacles.splice(i,1);continue;}}
        else if(sameLane){
          const safe=(o.kind==='barrier'&&jump>0.22)||(o.kind==='crate'&&jump>0.22)||(o.kind==='car'&&sliding>0.2);
          if(!safe){policeCatch+=0.48;police.position.z=4.8;}
        }
      }
      if(o.z>13){scene.remove(o.mesh);obstacles.splice(i,1);}
    }
    policeCatch=Math.max(0,policeCatch-dt*0.08);
    if(policeCatch>1.8)finish();
    updateHud();
  }
  player.position.y=running&&!paused?player.position.y:Math.sin(t*5)*0.035;
  camera.position.x=THREE.MathUtils.damp(camera.position.x,player.position.x*0.2,2,dt||0.016);
  camera.lookAt(player.position.x*0.16,1.3,-5);
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
