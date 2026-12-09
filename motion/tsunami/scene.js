import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const { W, H, P, lerp, wt, cl, el, txt } = F; const EZf = F.EZ.io;
F.setPill('GCSE GEOGRAPHY · NATURAL HAZARDS');
F.ctaWord = 140; F.ctaText = 'WAVE';
const SEA = '#4fc3f7', SAND = '#ffcc80', RED = '#ff5252', WH = '#e3f2fd', GO = '#ffd54f';
Object.assign(F.KEY, { jet: GO, plane: GO, fast: GO, boat: SEA, notice: SEA, earthquake: RED, lifts: RED, floor: RED, column: SEA, water: SEA, deep: SEA, ocean: SEA, less: SEA, metre: SEA, hundred: GO, kilometres: GO, long: GO, seven: GO, hour: GO, coast: SAND, shallower: SAND, front: RED, slows: RED, back: GO, catches: GO, energy: RED, piles: RED, ten: RED, metres: RED, high: RED, pulls: SAND, uncovering: SAND, bed: SAND, warning: RED, sign: RED, ground: GO });
F.setBg('linear-gradient(180deg,#0e2a52 0%,#2f6aa8 38%,#7fb3e0 52%,#0a1931 53%,#061226 100%)');
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;

const cam = new THREE.PerspectiveCamera(40, W / H, 0.1, 200);
scene.add(new THREE.AmbientLight(0xbfdfff, .45)); const sun = new THREE.DirectionalLight(0xfff1d6, 1.6); sun.position.set(-6, 10, 8); scene.add(sun);
// ---- world: x from -14 (open ocean) to +16 (land). sea level y = 0.
const X0 = -14, X1 = 16, ZD = 6;
const depth = x => x < 2 ? 4 : x < 9 ? lerp(4, 0.12, Math.pow((x - 2) / 7, 0.8)) : -lerp(0, 1, cl((x - 9) / 1.2)) * 0.6 - (x > 12 ? Math.pow((x - 12) / 4, 1.6) * 2.4 : 0); // negative = land height
const bedY = x => -depth(x);
// sea floor + land: extruded profile
const shp = new THREE.Shape(); shp.moveTo(X0, -6); for (let x = X0; x <= X1; x += .1) shp.lineTo(x, Math.min(3, bedY(x))); shp.lineTo(X1, -6); shp.lineTo(X0, -6);
const ground = new THREE.Mesh(new THREE.ExtrudeGeometry(shp, { depth: ZD, bevelEnabled: false, steps: 1 }), new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: .95 })); ground.position.z = -ZD / 2; scene.add(ground);
// grass/sand cap on land
const cap = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x66bb6a })); scene.add(cap); cap.visible = false;
{ const pts = []; for (let x = 9.0; x <= X1; x += .1) pts.push(new THREE.Vector3(x, bedY(x) + .02, ZD / 2 + .02)); scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, .07, 8), new THREE.MeshStandardMaterial({ color: 0x43a047 }))) }
// fault block (lifts during the earthquake)
const fault = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, ZD), new THREE.MeshStandardMaterial({ color: 0xa1887f, roughness: .9 })); scene.add(fault);
// town and hill markers
const town = new THREE.Group(); scene.add(town);
for (let i = 0; i < 9; i++) { const h = .3 + (i % 3) * .18; const b = new THREE.Mesh(new THREE.BoxGeometry(.32, h, .32), new THREE.MeshStandardMaterial({ color: [0xcfd8dc, 0xffab91, 0x90caf9][i % 3], roughness: .7 })); const x = 9.6 + (i % 3) * .55, z = -1.4 + Math.floor(i / 3) * 1.1; b.position.set(x, bedY(x) + h / 2, z); town.add(b) }
// ---- water: surface grid + front cross-section strip
const NX = 360, NZ = 12;
const surfGeo = new THREE.PlaneGeometry(X1 - X0, ZD, NX, NZ); surfGeo.rotateX(-Math.PI / 2); surfGeo.translate((X0 + X1) / 2, 0, 0);
const surf = new THREE.Mesh(surfGeo, new THREE.MeshPhysicalMaterial({ color: 0x1e88e5, roughness: .12, metalness: .05, clearcoat: 1, transparent: true, opacity: .9, side: THREE.DoubleSide })); scene.add(surf);
const secPos = new Float32Array((NX + 1) * 2 * 3), secCol = new Float32Array((NX + 1) * 2 * 3), idx = [];
for (let i = 0; i < NX; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, b, c, b, d, c) }
const secGeo = new THREE.BufferGeometry(); secGeo.setAttribute('position', new THREE.BufferAttribute(secPos, 3)); secGeo.setAttribute('color', new THREE.BufferAttribute(secCol, 3)); secGeo.setIndex(idx);
const sec = new THREE.Mesh(secGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .82, side: THREE.DoubleSide })); scene.add(sec);
// boat
const boat = new THREE.Group(); scene.add(boat);
const hull = new THREE.Mesh(new THREE.BoxGeometry(.7, .16, .28), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .4 })); boat.add(hull);
const cabin = new THREE.Mesh(new THREE.BoxGeometry(.28, .16, .22), new THREE.MeshStandardMaterial({ color: 0xff7043 })); cabin.position.set(-.08, .15, 0); boat.add(cabin);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .18, .4, .92)); composer.addPass(new OutputPass());
const proj = (x, y, z = ZD / 2) => { const p = new THREE.Vector3(x, y, z).project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };
// ---- wave physics: speed ~ sqrt(depth); amplitude grows towards the coast (shoaling, exaggerated for visibility)
const K = 0.37, LIFT = wt(30), T_HIT = 33.0;
const speed = x => K * Math.sqrt(Math.max(0.05, depth(x)));
const track = (() => { const out = []; let x = -7; for (let t = 0; t < 60; t += 1 / 60) { out.push(x); x += speed(x) / 60 } return out })();
const xcAt = st => st < LIFT ? -7 : track[Math.min(track.length - 1, Math.floor((st - LIFT) * 60))];
// story time: the live sim, except the drawback replay after 34.8 s rewinds to just before the trough reaches the coast
let tTrough = 0; for (let i = 0; i < track.length; i++) if (track[i] + 1.5 >= 8.6) { tTrough = LIFT + i / 60; break }
const simT = t => t < 34.75 ? t : tTrough - 0.6 + (t - 34.75) * 0.75;
const amp = x => 0.26 * Math.pow(4 / Math.max(.15, depth(x)), .55);
function eta(x, st) {
  if (st < LIFT) return 0;
  const xc = xcAt(st), born = P(st, LIFT, LIFT + 1.2, 'io');
  const lam = 1.1 * Math.sqrt(Math.max(.15, depth(xc))) + .25; // wavelength shrinks in shallow water
  const A = amp(xc) * born; const g = (u, s) => Math.exp(-u * u / (2 * s * s));
  // crest with a trough running ahead of it (drawback at the coast), plus the seaward-going half
  let e = A * (g(x - xc, lam * .55) - .55 * g(x - xc - lam * 1.35, lam * .45));
  const xl = -7 - (st - LIFT) * K * 2; e += .16 * born * g(x - xl, 1.3) * Math.max(0, 1 - (st - LIFT) / 14);
  if (x > 9.0 + .05) e = Math.min(e, 0) * 0; // no water on land
  return e;
}
// the hook uses a calm demo swell passing under the boat
const demoEta = (x, t) => .1 * Math.exp(-Math.pow((x - lerp(-11, 1, t / 5.9)) / 1.8, 2));
function waterAt(x, t) { if (t < 5.9) return demoEta(x, t); return eta(x, simT(t)) }
function draw3d(t) {
  const st = simT(t);
  // fault uplift
  const up = P(t, LIFT - .2, LIFT + .4, 'back') * (t >= 5.9 ? 1 : 0); fault.position.set(-7, bedY(-7) - .6 + .5 * up, 0);
  // water surface
  const p = surfGeo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); const wet = x <= 9.05; let y = waterAt(x, t); if (!wet) y = -3; p.setY(i, y) }
  p.needsUpdate = true; surfGeo.computeVertexNormals();
  // cross-section strip at the front (z = +ZD/2)
  const top = new THREE.Color(0x4fc3f7), bot = new THREE.Color(0x0d47a1);
  for (let i = 0; i <= NX; i++) { const x = X0 + (X1 - X0) * i / NX; const wet = x <= 9.05; const y = wet ? waterAt(x, t) : bedY(x); const yb = Math.min(y, bedY(x) + (x > -8.5 && x < -5.5 ? .5 * up : 0));
    secPos.set([x, y, ZD / 2 + .01, x, yb, ZD / 2 + .01], i * 6); secCol.set([top.r, top.g, top.b, bot.r, bot.g, bot.b], i * 6) }
  secGeo.attributes.position.needsUpdate = true; secGeo.attributes.color.needsUpdate = true; secGeo.computeBoundingSphere();
  // boat (hook)
  const bx = -5; boat.visible = t < 12.6; const by = waterAt(bx, t), sl = (waterAt(bx + .2, t) - waterAt(bx - .2, t)) / .4; boat.position.set(bx, by + .06, ZD / 2 - .4); boat.rotation.z = Math.atan(sl);
  // camera shots
  let cp, look; const shake = t > LIFT - .2 && t < LIFT + 1.4 ? Math.sin(t * 60) * .06 * (1 - (t - LIFT + .2) / 1.6) : 0;
  const shot = (x, y, d) => [new THREE.Vector3(x, y + d * .16, d + ZD / 2), new THREE.Vector3(x, y, 0)];
  const keys = [[0, -5, .2, 6], [5.7, -5, .2, 6], [6.3, -7, -1.8, 12], [wt(45) - .4, -7, -1.8, 12], [wt(81) - .4, 1.5, -1.2, 12.5], [wt(81) + 1.2, 4.5, -.9, 12], [31.0, 7.2, -.4, 10], [32.2, 8.6, .3, 7.5], [34.6, 8.6, .3, 7.5], [34.9, 8.2, 0, 7], [wt(136) - .3, 8.2, 0, 7], [wt(136) + .7, 12.2, 1.2, 9], [99, 12.2, 1.2, 9]];
  let k = 0; while (k < keys.length - 2 && t >= keys[k + 1][0]) k++;
  const [ta, xa, ya, da] = keys[k], [tb, xb, yb, db] = keys[k + 1]; const q = EZf(cl((t - ta) / Math.max(.01, tb - ta)));
  let fx = lerp(xa, xb, q); if (t > wt(45) - .4 && t < wt(81) - .4) fx = lerp(-7, xcAt(st), P(t, wt(45) - .4, wt(45) + 1.6, 'io'));
  [cp, look] = shot(fx, lerp(ya, yb, q), lerp(da, db, q));
  cam.position.copy(cp).add(new THREE.Vector3(shake, shake * .6, 0)); cam.lookAt(look); cam.updateMatrixWorld();
  composer.render();
}
function render(t) {
  F.frameStart(); const T = F.title; draw3d(t); const st = simT(t);
  // hook
  if (t < wt(10) - .1) T.innerHTML = `<div style="font-size:${150 * P(t, .1, .5, 'back')}px;color:${GO};line-height:1">≈ 700 km/h</div><div style="font-size:60px;opacity:${P(t, wt(6), wt(9) + .3)}">AS FAST AS A <span style="color:${GO}">JET PLANE</span></div>`;
  else if (t < 5.9) T.innerHTML = `<div style="font-size:${74 * P(t, wt(10) - .1, wt(10) + .3, 'back')}px">FROM A BOAT?</div><div style="font-size:${84 * P(t, wt(21) - .1, wt(22) + .3, 'back')}px;color:${SEA}">YOU'D BARELY NOTICE</div>`;
  else if (t < wt(45) - .2) { const a = P(t, wt(26) - .1, wt(26) + .3, 'back'); T.innerHTML = `<div style="font-size:${110 * a}px;color:${RED}">EARTHQUAKE</div><div style="font-size:52px;opacity:${P(t, wt(31), wt(31) + .3)}">sea floor lifts → water column pushed up</div>`;
    if (t > wt(31)) { const [x, y] = proj(-7, bedY(-7) + .4); el('path', { d: `M${x} ${y + 60} L${x} ${y - 40} M${x - 22} ${y - 14} L${x} ${y - 40} L${x + 22} ${y - 14}`, stroke: RED, 'stroke-width': 10, fill: 'none', 'stroke-linecap': 'round', opacity: P(t, wt(31), wt(31) + .3) }) } }
  else if (t < wt(81) - .2) { T.style.top = '260px';
    const h = P(t, wt(52) - .1, wt(55) + .3), l = P(t, wt(61) - .1, wt(64) + .3), v = P(t, wt(66) - .1, wt(76) + .3, 'back');
    T.innerHTML = `<div style="font-size:52px;color:#9fd2ff">IN THE DEEP OCEAN</div><div style="font-size:58px;opacity:${h}">height <span style="color:${SEA}">&lt; 1 m</span></div><div style="font-size:58px;opacity:${l}">length <span style="color:${GO}">&gt; 100 km</span></div>`
      + `<div style="font-size:${60 * v}px;margin-top:18px">v = √(g × d) = √(9.8 × 4000)</div><div style="font-size:${84 * v}px;color:${GO}">≈ 713 km/h</div>`;
    if (l > 0) { const xc = xcAt(st), lam = 1.1 * 2 + .25; const [a1, b1] = proj(xc - lam, 1.0), [a2, b2] = proj(xc + lam, 1.0); el('line', { x1: a1, y1: b1, x2: a2, y2: b2, stroke: GO, 'stroke-width': 5, opacity: l }) } }
  else if (t < 31.2) { T.style.top = '260px'; const a = P(t, wt(91) - .1, wt(97) + .3, 'back'), b = P(t, wt(98) - .1, wt(101) + .3, 'back'), c = P(t, wt(102) - .1, wt(107) + .3, 'back');
    T.innerHTML = `<div style="font-size:60px;color:${SAND}">SHALLOWER WATER</div><div style="font-size:${54 * a}px;color:${RED}">front slows down</div><div style="font-size:${54 * b}px;color:${GO}">back catches up</div><div style="font-size:${64 * c}px;color:${RED}">energy piles up ↑</div>` }
  else if (t < 34.75) { T.style.top = '280px'; T.innerHTML = `<div style="font-size:${150 * P(t, wt(117) - .1, wt(121) + .3, 'back')}px;color:${RED};line-height:1">10+ m</div><div style="font-size:52px;opacity:${P(t, wt(108), wt(110) + .3)}">from less than 1 m at sea</div>` }
  else if (t < wt(136) - .2) { T.style.top = '280px'; T.innerHTML = `<div style="font-size:${64 * P(t, wt(122) - .1, wt(126) + .3, 'back')}px;color:${SAND}">THE SEA PULLS BACK</div><div style="font-size:${100 * P(t, wt(132) - .1, wt(135) + .3, 'back')}px;color:${RED}">⚠ WARNING SIGN</div>` }
  else if (t < wt(140) - .1) { T.style.top = '300px'; T.innerHTML = `<div style="font-size:${100 * P(t, wt(136) - .1, wt(139) + .3, 'back')}px;color:${GO}">GET TO<br>HIGH GROUND ↑</div>` }
  F.cta(t, SEA); F.captions(t);
}
window.render = render; window.ready = true;
