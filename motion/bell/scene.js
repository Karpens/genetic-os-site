import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const { W, H, P, lerp, wt, cl, el, txt } = F;
F.setPill('A-LEVEL MATHS · STATISTICS');
F.ctaWord = 134; F.ctaText = 'BELL';
const GO = '#ffcf4d', PK = '#ff4fa3', CY = '#56e0ff', WH = '#fff', MUT = '#a9b3d6', B1 = '#56e0ff', B2 = '#8c7bff', B3 = '#ff4fa3';
Object.assign(F.KEY, { thousand: GO, balls: GO, same: GO, shape: GO, left: PK, right: CY, fifty: GO, middle: GO, far: PK, rare: PK, bell: GO, curve: GO, normal: GO, distribution: GO, mean: CY, mu: CY, standard: B2, deviation: B2, sigma: B2, spread: B2, sixty: B1, eight: B1, ninety: B2, five: B2, nine: B3, seven: B3, heights: GO, measurement: GO, errors: GO });
F.setBg('radial-gradient(1100px 1500px at 50% 45%,#1b1840 0%,#0c0b22 55%,#04040c 100%)');
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
const cam = new THREE.PerspectiveCamera(36, W / H, .1, 200);
scene.add(new THREE.AmbientLight(0x8a86ff, .4)); const key = new THREE.DirectionalLight(0xffffff, 2); key.position.set(3, 6, 8); scene.add(key);

// ---------- Galton board: 10 rows of pegs -> 11 bins
const ROWS = 10, S = .42, DY = .28, Y0 = 2.6, YBIN = Y0 - ROWS * DY, YF = YBIN - 2.3, N = 1000, R = .028;
const board = new THREE.Group(); scene.add(board);
const back = new THREE.Mesh(new THREE.BoxGeometry(5.3, 6.1, .06), new THREE.MeshPhysicalMaterial({ color: 0x1a1d3d, roughness: .35, metalness: .1, transparent: true, opacity: .55 })); back.position.set(0, (Y0 + .6 + YF) / 2, -.12); board.add(back);
const pegMat = new THREE.MeshStandardMaterial({ color: 0xd9def5, metalness: .8, roughness: .2 });
const pegGeo = new THREE.CylinderGeometry(.035, .035, .2, 16); pegGeo.rotateX(Math.PI / 2);
for (let r = 0; r < ROWS; r++) for (let j = 0; j <= r; j++) { const m = new THREE.Mesh(pegGeo, pegMat); m.position.set((j - r / 2) * S, Y0 - r * DY, 0); board.add(m) }
const divMat = new THREE.MeshPhysicalMaterial({ color: 0x9fb4ff, metalness: .3, roughness: .2, transparent: true, opacity: .45 });
for (let k = 0; k <= 11; k++) { const d = new THREE.Mesh(new THREE.BoxGeometry(.018, YBIN - YF - .05, .16), divMat); d.position.set((k - 5.5) * S, (YBIN + YF) / 2 - .05, 0); board.add(d) }
const floor = new THREE.Mesh(new THREE.BoxGeometry(11 * S + .1, .04, .2), divMat); floor.position.set(0, YF - .02, 0); board.add(floor);
// funnel
for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(.9, .03, .16), divMat); f.position.set(s * .5, Y0 + .55, 0); f.rotation.z = -s * .55; board.add(f) }

// ---------- deterministic simulation of every ball
let sd = 20261213; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const TRK = 60; const balls = [];
for (let i = 0; i < N; i++) {
  let rel, h; if (i < TRK) { rel = .15 + i * .07; h = .1 } else if (i === TRK) { rel = wt(14) - .3; h = .34 } else { const u = (i - TRK - 1) / (N - TRK - 2); rel = lerp(5.0, 15.2, Math.pow(u, .75)); h = .085 }
  const dirs = []; for (let r = 0; r < ROWS; r++) dirs.push(i === TRK ? [1, 0, 1, 1, 0, 0, 1, 0, 1, 0][r] : rnd() < .5 ? 0 : 1);
  const k = dirs.reduce((a, b) => a + b, 0); const tBin = rel + 1.2 * h + ROWS * h; balls.push({ rel, h, dirs, k, tBin, jit: (rnd() - .5) * .03 }) }
const binCount = new Array(11).fill(0);
[...balls.keys()].sort((a, b) => balls[a].tBin - balls[b].tBin).forEach(i => { const b = balls[i]; b.idx = binCount[b.k]++; const col = b.idx % 7, row = Math.floor(b.idx / 7);
  b.sx = (b.k - 5) * S + (col - 3) * .056 + (row % 2 ? .014 : -.014); b.sy = YF + R + row * .05; b.fd = Math.sqrt(2 * (YBIN - b.sy) / 22); b.tLand = b.tBin + b.fd });
const T_ALL = Math.max(...balls.map(b => b.tLand));
function ballPos(b, t, out) {
  const tt = t - b.rel; if (tt < 0) return false;
  const h = b.h; let x, y;
  if (tt < 1.2 * h) { const u = tt / (1.2 * h); x = b.jit * (1 - u); y = lerp(Y0 + .65, Y0 + .07, u * u) }
  else if (tt < 1.2 * h + ROWS * h) { const q = (tt - 1.2 * h) / h; const r = Math.floor(q), u = q - r; let xa = 0; for (let j = 0; j < r; j++) xa += b.dirs[j] ? S / 2 : -S / 2; const xb = xa + (b.dirs[r] ? S / 2 : -S / 2);
    x = lerp(xa, xb, u); y = lerp(Y0 - r * DY, Y0 - (r + 1) * DY, u * u) + .07 + .1 * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (1 - u * .5); if (r === ROWS - 1) y = lerp(Y0 - r * DY + .07, YBIN, u * u) }
  else { const u = Math.min(1, (tt - 1.2 * h - ROWS * h) / b.fd); x = lerp((b.k - 5) * S, b.sx, Math.min(1, u * 1.5)); y = lerp(YBIN, b.sy, u * u) }
  out.set(x, y, 0); return true }
const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(R, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffc94d, emissive: 0x8a5a00, emissiveIntensity: .55, metalness: .3, roughness: .3 }), N); scene.add(inst);
const tball = new THREE.Mesh(new THREE.SphereGeometry(.07, 24, 16), new THREE.MeshStandardMaterial({ color: 0xff4fa3, emissive: 0xff2d8a, emissiveIntensity: 1.2 })); scene.add(tball);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .5, .5, .7); composer.addPass(bloom); composer.addPass(new OutputPass());
const proj = (x, y) => { const p = new THREE.Vector3(x, y, 0).project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };
const M = new THREE.Matrix4(), V = new THREE.Vector3(), HID = new THREE.Matrix4().makeScale(0, 0, 0);
const T_BACK = wt(25) - .6;
function draw3d(t) {
  let landed = 0; const dim = P(t, wt(92) - .3, wt(92) + .3) * .55;
  for (let i = 0; i < N; i++) { const b = balls[i]; if (i === TRK) { inst.setMatrixAt(i, HID); continue } if (ballPos(b, t, V)) { M.makeTranslation(V.x, V.y, V.z); inst.setMatrixAt(i, M); if (t >= b.tLand) landed++ } else inst.setMatrixAt(i, HID) }
  inst.instanceMatrix.needsUpdate = true; inst.material.emissiveIntensity = .55 * (1 - dim); inst.material.opacity = 1;
  const tb = balls[TRK]; tball.visible = ballPos(tb, t, V); tball.position.copy(V); tball.scale.setScalar(t > tb.tLand ? .6 : 1);
  if (t >= tb.tLand) landed++;
  const q = P(t, T_BACK, T_BACK + 2.2, 'io'), hk = P(t, 0, 3.6, 'io');
  cam.position.set(lerp(.6 - .6 * hk, 0, q), lerp(1.9, .15, q), lerp(lerp(5.4, 7.2, hk), 15.4, q)); cam.lookAt(0, lerp(1.75, .05, q), 0); cam.updateMatrixWorld();
  composer.render(); return landed;
}
// normal curve fitted to the board: Binomial(10, 0.5) -> mean 5, sd √2.5
const SIG = Math.sqrt(2.5) * S; const hOf = x => N / (Math.sqrt(2 * Math.PI) * Math.sqrt(2.5)) * Math.exp(-.5 * (x / SIG) ** 2) / 7 * .05;
function curvePts(a, b) { const pts = []; for (let x = a; x <= b + 1e-6; x += .02) pts.push(proj(x, YF + hOf(x) + .02)); return pts }
function band(k, col, a) { const xs = k * SIG; const top = curvePts(-xs, xs); const [x0, y0] = proj(-xs, YF), [x1] = proj(xs, YF);
  el('path', { d: F.path(top) + ` L${x1} ${y0} L${x0} ${y0} Z`, fill: col, 'fill-opacity': .28 * a, stroke: col, 'stroke-width': 3, 'stroke-opacity': a }) }
function render(t) {
  F.frameStart(); const T = F.title; T.style.textShadow = '0 4px 18px rgba(0,0,0,.75)'; const landed = draw3d(t);
  // counter
  if (t > .2 && t < wt(55)) { const a = P(t, .2, .5); el('rect', { x: 780, y: 1446, width: 250, height: 64, rx: 32, fill: 'rgba(255,207,77,.12)', stroke: GO, 'stroke-width': 2, opacity: a }); txt(905, 1489, `${landed} / 1000`, 34, GO, a, 'middle', 900) }
  // tracked ball: L/R labels + trail
  const tb = balls[TRK]; if (t >= tb.rel && t < T_BACK + .6) { const pts = []; const a = 1 - P(t, T_BACK, T_BACK + .6); for (let s = tb.rel; s <= Math.min(t, tb.tLand); s += .02) { ballPos(tb, s, V); pts.push(proj(V.x, V.y)) }
    if (pts.length > 1) el('path', { d: F.path(pts), stroke: PK, 'stroke-width': 5, fill: 'none', opacity: .7 * a, 'stroke-dasharray': '2 10', 'stroke-linecap': 'round' });
    for (let r = 0; r < ROWS; r++) { const tr = tb.rel + 1.2 * tb.h + r * tb.h; if (t >= tr) { let x = 0; for (let j = 0; j < r; j++) x += tb.dirs[j] ? S / 2 : -S / 2; const [px, py] = proj(x + (tb.dirs[r] ? .2 : -.2), Y0 - r * DY + .02); const R_ = tb.dirs[r];
      txt(px + (R_ ? 26 : -26), py + 12, R_ ? 'R' : 'L', 34, R_ ? CY : PK, a * P(t, tr, tr + .15), R_ ? 'start' : 'end', 900) } } }
  // curve + bands
  const cv = P(t, wt(59) - .2, wt(60) + .6, 'io');
  if (cv > 0) { const xm = 2.3; const pts = curvePts(-xm, -xm + 2 * xm * cv); el('path', { d: F.path(pts), stroke: WH, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', filter: 'drop-shadow(0 0 10px rgba(255,255,255,.8))' }) }
  const mu = P(t, wt(71) - .1, wt(71) + .4); if (mu > 0) { const [x, y] = proj(0, YF), [, y2] = proj(0, YF + hOf(0) + .3); el('line', { x1: x, y1: y, x2: x, y2, stroke: CY, 'stroke-width': 5, 'stroke-dasharray': '10 8', opacity: mu }); txt(x, y2 - 16, 'μ', 64, CY, mu) }
  const sg = P(t, wt(80) - .1, wt(80) + .4) * (1 - P(t, wt(92) - .2, wt(92) + .2)); if (sg > 0) { const yy = YF + hOf(SIG) * .55; const [x0, y0] = proj(0, yy), [x1] = proj(SIG, yy);
    el('path', { d: `M${x0} ${y0} L${x1} ${y0} M${x1 - 18} ${y0 - 14} L${x1} ${y0} L${x1 - 18} ${y0 + 14}`, stroke: B2, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', opacity: sg }); txt((x0 + x1) / 2, y0 - 22, 'σ', 58, B2, sg) }
  const b3 = P(t, wt(114) - .1, wt(114) + .5), b2 = P(t, wt(107) - .1, wt(107) + .5), b1 = P(t, wt(93) - .1, wt(93) + .5);
  if (b3 > 0) band(3, B3, b3); if (b2 > 0) band(2, B2, b2); if (b1 > 0) band(1, B1, b1);
  if (b1 > 0) { for (const k of [-3, -2, -1, 1, 2, 3]) { const a = Math.abs(k) === 1 ? b1 : Math.abs(k) === 2 ? b2 : b3; if (a <= 0) continue; const [x, y] = proj(k * SIG, YF); txt(x, y + 50, (k > 0 ? '+' : '−') + Math.abs(k) + 'σ', 34, [B1, B2, B3][Math.abs(k) - 1], a, 'middle', 900) } }
  // titles
  T.style.top = '250px';
  if (t < wt(14) - .1) T.innerHTML = `<div style="font-size:${120 * P(t, .05, .45, 'back')}px;color:${GO};line-height:1">1,000 BALLS</div><div style="font-size:${60 * P(t, wt(7) - .1, wt(10) + .3, 'back')}px">always the <span style="color:${GO}">same shape</span></div>`;
  else if (t < wt(25) - .1) T.innerHTML = `<div style="font-size:${70 * P(t, wt(14) - .1, wt(16) + .3, 'back')}px">every peg:</div><div style="font-size:${84 * P(t, wt(19) - .1, wt(22) + .3, 'back')}px"><span style="color:${PK}">LEFT</span> or <span style="color:${CY}">RIGHT</span></div><div style="font-size:${64 * P(t, wt(23) - .1, wt(24) + .3, 'back')}px;color:${GO}">50 / 50</div>`;
  else if (t < wt(40) - .1) T.innerHTML = `<div style="font-size:${62 * P(t, wt(25) - .1, wt(33) + .3, 'back')}px">mix of <span style="color:${PK}">L</span> &amp; <span style="color:${CY}">R</span></div><div style="font-size:${66 * P(t, wt(34) - .1, wt(39) + .3, 'back')}px;color:${GO}">→ lands near the middle</div>`;
  else if (t < wt(59) - .2) T.innerHTML = `<div style="font-size:${60 * P(t, wt(40) - .1, wt(46) + .3, 'back')}px">far out = (almost) all one way</div><div style="font-size:${60 * P(t, wt(52) - .1, wt(54) + .3, 'back')}px;color:${PK}">all 10 right: 1 in 1024</div>`;
  else if (t < wt(64) - .1) T.innerHTML = `<div style="font-size:${84 * P(t, wt(59) - .1, wt(60) + .3, 'back')}px;color:${GO}">BELL CURVE</div><div style="font-size:${60 * P(t, wt(62) - .1, wt(63) + .3, 'back')}px">the normal distribution</div>`;
  else if (t < wt(85) - .1) T.innerHTML = `<div style="font-size:${60 * P(t, wt(64) - .1, wt(69) + .3, 'back')}px">just 2 numbers</div><div style="font-size:${58 * P(t, wt(71) - .1, wt(75) + .3, 'back')}px"><span style="color:${CY}">μ</span> = mean (centre)</div><div style="font-size:${58 * P(t, wt(78) - .1, wt(84) + .3, 'back')}px"><span style="color:${B2}">σ</span> = standard deviation (spread)</div>`;
  else if (t < wt(121) - .1) { const r = (a, c, s, l) => `<div style="font-size:${66 * a}px;color:${c};line-height:1.15">${s} <span style="font-size:${44 * a}px;color:${WH}">${l}</span></div>`;
    T.innerHTML = (b1 > 0 ? '' : `<div style="font-size:${60 * P(t, wt(87) - .1, wt(91) + .3, 'back')}px">same rule, every time</div>`) + (b1 > 0 ? r(b1, B1, '68%', 'within ±1σ') : '') + (b2 > 0 ? r(b2, B2, '95%', 'within ±2σ') : '') + (b3 > 0 ? r(b3, B3, '99.7%', 'within ±3σ') : '') }
  else if (t < wt(134) - .1) T.innerHTML = `<div style="font-size:${56 * P(t, wt(121) - .1, wt(122) + .3, 'back')}px">used to model…</div><div style="font-size:${66 * P(t, wt(125) - .1, wt(125) + .3, 'back')}px;color:${GO}">heights</div><div style="font-size:${66 * P(t, wt(127) - .1, wt(128) + .3, 'back')}px;color:${GO}">measurement errors</div>`;
  F.cta(t, GO); F.captions(t);
}
window.render = render; window.ready = true;
