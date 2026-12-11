import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const { W, H, P, lerp, wt, cl, el, txt } = F;
F.setPill('GCSE PHYSICS · FORCES & MOTION');
F.ctaWord = 131; F.ctaText = 'FALL';
const RED = '#ff5a5f', BLU = '#4fc3f7', GO = '#ffd54f', WH = '#ffffff', MUT = '#cfe3ff', GRN = '#69f0ae';
Object.assign(F.KEY, { hundred: GO, kilometres: GO, hour: GO, stops: GO, gravity: RED, weight: RED, accelerates: RED, downwards: RED, faster: GO, air: BLU, resistance: BLU, resultant: GO, smaller: GO, acceleration: GO, twelve: GO, seconds: GO, equals: GRN, balanced: GRN, zero: GRN, constant: GRN, terminal: GRN, velocity: GRN, parachute: GO, area: BLU, up: BLU, slows: BLU, drops: BLU, balance: GRN, lower: GRN, land: GRN });
F.setBg('linear-gradient(180deg,#06142f 0%,#103a70 40%,#235f9e 75%,#2f74b4 100%)');

// ---------------- physics (real numbers: g = 9.8, terminal 55 m/s ≈ 198 km/h, open-canopy terminal 5 m/s)
const g = 9.8, VT1 = 55, VT2 = 5, C1 = g / VT1 ** 2, C2 = g / VT2 ** 2;
const T0 = wt(21) - .1, TOPEN = wt(88), R1 = 12 / (wt(64) - T0), R2 = .42, PH_OPEN = (TOPEN - T0) * R1, RAMP = 2.5;
const ph = t => t < T0 ? 0 : t < TOPEN ? (t - T0) * R1 : PH_OPEN + (t - TOPEN) * R2;
const cAt = p => p < PH_OPEN ? C1 : lerp(C1, C2, cl((p - PH_OPEN) / RAMP) ** 2);
const SIM = []; { let v = 0, p = 0; const dt = .001; for (let i = 0; i <= 30000; i++) { if (i % 10 === 0) SIM.push([v, cAt(p) * v * v]); v += (g - cAt(p) * v * v) * dt; p += dt } } // every 0.01 s physics
const simAt = p => SIM[Math.min(SIM.length - 1, Math.max(0, Math.round(p * 100)))];
const state = t => { if (t < T0) return { v: VT1, D: g, p: 0, hook: true }; const p = ph(t); const [v, D] = simAt(p); return { v, D, p } };
// distance fallen (for cloud scrolling) in story time
const DIST = []; { let d = 0; for (let i = 0; i < 60 * 30; i++) { const t = i / 30; DIST.push(d); const s = state(t); d += s.v / 30 * (t < T0 ? 1 : t < TOPEN ? R1 : R2) } }
const distAt = t => DIST[Math.min(DIST.length - 1, Math.floor(t * 30))];

// ---------------- 3D
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
const cam = new THREE.PerspectiveCamera(38, W / H, .1, 400);
scene.add(new THREE.HemisphereLight(0xdff1ff, 0x335577, .9)); const sun = new THREE.DirectionalLight(0xfff0d8, 1.8); sun.position.set(4, 8, 6); scene.add(sun);
// diver
const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: .05 });
const SUIT = mat(0xff7a1a), SUIT2 = mat(0x1d2b53), SKIN = mat(0xf2c6a0), HELM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .2, clearcoat: 1 });
const diver = new THREE.Group(); scene.add(diver);
const body = new THREE.Group(); diver.add(body); // body axis along +x (head), belly faces -y
const cap = (r, l, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 16), m);
const torso = cap(.2, .55, SUIT); torso.rotation.z = Math.PI / 2; body.add(torso);
const stripe = cap(.205, .12, SUIT2); stripe.rotation.z = Math.PI / 2; stripe.position.x = -.05; body.add(stripe);
const head = new THREE.Mesh(new THREE.SphereGeometry(.17, 24, 16), HELM); head.position.set(.55, .04, 0); body.add(head);
const visor = new THREE.Mesh(new THREE.SphereGeometry(.172, 24, 16, -.9, 1.8, 1.2, .9), new THREE.MeshPhysicalMaterial({ color: 0x111827, roughness: .05, clearcoat: 1, metalness: .4 })); visor.position.copy(head.position); visor.rotation.z = -.4; body.add(visor);
const pack = new THREE.Mesh(new THREE.BoxGeometry(.42, .14, .3), SUIT2); pack.position.set(-.02, .2, 0); body.add(pack);
const limbs = [];
function limb(side, front) { // upper + lower segment
  const g1 = new THREE.Group(); body.add(g1); g1.position.set(front ? .3 : -.35, 0, side * .14);
  const a = cap(.07, .3, front ? SUIT : SUIT2); a.rotation.z = Math.PI / 2; a.position.x = front ? .02 : -.18; g1.add(a);
  const g2 = new THREE.Group(); g2.position.x = front ? .02 : -.36; g1.add(g2);
  const b = cap(.06, .28, front ? SUIT : SUIT2); b.rotation.z = Math.PI / 2; b.position.x = front ? .16 : -.16; g2.add(b);
  const end = new THREE.Mesh(new THREE.SphereGeometry(front ? .06 : .07, 12, 8), front ? SKIN : mat(0x222222)); end.position.x = front ? .33 : -.33; g2.add(end);
  limbs.push({ g1, g2, side, front }); }
limb(1, true); limb(-1, true); limb(1, false); limb(-1, false);
function pose(arch, upright) {
  for (const L of limbs) { if (L.front) { L.g1.rotation.set(0, L.side * lerp(1.2, .7, upright), lerp(.35, 1.3, upright)); L.g2.rotation.set(0, -L.side * lerp(1.0, .2, upright), lerp(.5, .2, upright)); }
    else { L.g1.rotation.set(0, -L.side * lerp(.35, .1, upright), lerp(.25 * arch, -.1, upright)); L.g2.rotation.set(0, 0, lerp(-.9 * arch, -.15, upright)); } } }
// canopy (ram-air style dome with stripes) + lines
const canopy = new THREE.Group(); diver.add(canopy);
{ const geo = new THREE.SphereGeometry(1.7, 48, 10, 0, Math.PI * 2, 0, .95); geo.scale(1.25, .55, .75); const col = []; const pos = geo.attributes.position; const c1 = new THREE.Color(0xff3d57), c2 = new THREE.Color(0xfff3e0), c3 = new THREE.Color(0x2962ff);
  for (let i = 0; i < pos.count; i++) { const a = Math.atan2(pos.getZ(i), pos.getX(i)); const k = Math.floor((a + Math.PI) / (Math.PI * 2) * 12) % 3; const c = [c1, c2, c3][k]; col.push(c.r, c.g, c.b) }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const dome = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: THREE.DoubleSide })); canopy.add(dome);
  const lp = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; lp.push(new THREE.Vector3(Math.cos(a) * 1.7 * 1.25 * .8, -.33, Math.sin(a) * 1.7 * .75 * .8), new THREE.Vector3(0, -1.95 / .62 + .05, 0)) }
  canopy.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lp), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7 }))); }
canopy.position.y = 1.4; const CS = .62;
// clouds
const cTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.5, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c) })();
const clouds = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 70; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cTex, transparent: true, opacity: .28, depthWrite: false })); const sc = 2 + rnd() * 5; s.scale.set(sc * 1.6, sc, 1); s.userData = { x: (rnd() - .5) * 26, y0: rnd() * 80, z: -6 - rnd() * 30 }; scene.add(s); clouds.push(s) }
// speed streaks
const NS = 90, sPos = new Float32Array(NS * 6), streakData = []; for (let i = 0; i < NS; i++) streakData.push({ x: (rnd() - .5) * 8, y0: rnd() * 20, z: (rnd() - .5) * 6 - 1, l: .6 + rnd() * 1.2 });
const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
const streaks = new THREE.LineSegments(sGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); scene.add(streaks);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .12, .4, .95)); composer.addPass(new OutputPass());
const proj = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };

function draw3d(t, s) {
  const open = P(t, TOPEN - .05, TOPEN + 1.3, 'back'), up = P(t, TOPEN, TOPEN + 1.6, 'io');
  canopy.visible = t >= TOPEN - .05; canopy.scale.set(CS * lerp(.05, 1, open), CS * lerp(.05, 1, cl(open)), CS * lerp(.05, 1, open));
  // body: horizontal belly-down -> upright under canopy
  body.rotation.set(0, 0, lerp(0, Math.PI / 2, up)); body.position.y = lerp(0, -.1, up);
  pose(1, up);
  const wob = Math.sin(t * 2.1) * .04 * (1 - up);
  diver.rotation.set(wob, lerp(-.55 + Math.sin(t * .35) * .25, -.25 + Math.sin(t * .4) * .1, up), wob * .6);
  // camera: close side view while falling, pulled back once the canopy opens
  const back = P(t, TOPEN - .2, TOPEN + 1.8, 'io'); const hook = t < T0 ? 1 - P(t, 0, 1.2, 'io') : 0;
  cam.position.set(lerp(.6, .8, back) + hook * .8, lerp(-.9, .2, back), lerp(7, 14, back) + hook * 1.6); cam.lookAt(0, lerp(-.15, -.02, back), 0); cam.updateMatrixWorld();
  // clouds + streaks scroll upwards with the distance fallen
  const d = distAt(t) * .09; const vis = s.v / VT1;
  for (const c of clouds) { const u = c.userData; let y = ((u.y0 + d * (8 / (-u.z))) % 80); c.position.set(u.x, y - 40, u.z) }
  for (let i = 0; i < NS; i++) { const q = streakData[i]; const y = ((q.y0 + d * 2.2) % 20) - 10; const l = q.l * vis * 1.4; sPos.set([q.x, y, q.z, q.x, y - l, q.z], i * 6) }
  sGeo.attributes.position.needsUpdate = true; streaks.material.opacity = .55 * cl(vis * 1.3 - .15);
  composer.render();
}

// ---------------- 2D overlays
function arrow(x, y, len, dir, col, label, a = 1, lw = 16) { // dir: -1 up, 1 down
  if (a <= 0.01 || Math.abs(len) < 4) return; const L = Math.max(0, len); const y2 = y + dir * L; const hd = Math.min(46, L * .6);
  el('line', { x1: x, y1: y, x2: x, y2: y2 - dir * hd * .7, stroke: col, 'stroke-width': lw, 'stroke-linecap': 'round', opacity: a });
  el('path', { d: `M${x - hd * .62} ${y2 - dir * hd} L${x} ${y2} L${x + hd * .62} ${y2 - dir * hd} Z`, fill: col, opacity: a });
  if (label) txt(x + 40, y2 - dir * hd * .2 + 12, label, 34, col, a, 'start', 900) }
const GX = 130, GY = 1205, GW = 820, GH = 215, TMAX = 26, VMAX = 220;
const gx = p => GX + p / TMAX * GW, gy = kmh => GY + GH - kmh / VMAX * GH;
function graph(t, s, a) {
  if (a <= 0) return; const gr = el('g', { opacity: a });
  el('rect', { x: GX - 70, y: GY - 76, width: GW + 110, height: GH + 140, rx: 30, fill: 'rgba(6,16,38,.62)', stroke: 'rgba(255,255,255,.14)', 'stroke-width': 2 }, null, gr);
  for (const v of [0, 100, 200]) { el('line', { x1: GX, y1: gy(v), x2: GX + GW, y2: gy(v), stroke: 'rgba(255,255,255,.12)', 'stroke-width': 2 }, null, gr); txt(GX - 14, gy(v) + 10, v, 26, MUT, .8, 'end', 700, gr) }
  for (const p of [0, 12, 24]) txt(gx(p), GY + GH + 38, p + (p ? ' s' : ''), 26, p === 12 ? GO : MUT, .85, 'middle', 800, gr);
  txt(GX, GY - 34, 'SPEED (km/h)', 26, MUT, .9, 'start', 800, gr); txt(GX + GW, GY + GH + 38, 'time', 26, MUT, .7, 'end', 700, gr);
  el('line', { x1: GX, y1: GY - 10, x2: GX, y2: GY + GH, stroke: 'rgba(255,255,255,.5)', 'stroke-width': 3 }, null, gr); el('line', { x1: GX, y1: GY + GH, x2: GX + GW, y2: GY + GH, stroke: 'rgba(255,255,255,.5)', 'stroke-width': 3 }, null, gr);
  // terminal lines
  const tv1 = P(t, wt(83) - .2, wt(85) + .3); if (tv1 > 0) { el('line', { x1: GX, y1: gy(198), x2: GX + GW, y2: gy(198), stroke: GRN, 'stroke-width': 3, 'stroke-dasharray': '12 10', opacity: tv1 }, null, gr); txt(GX + GW - 6, gy(198) - 12, 'terminal velocity ≈ 200 km/h', 26, GRN, tv1, 'end', 800, gr) }
  const tv2 = P(t, wt(124) - .2, wt(126) + .3); if (tv2 > 0) { el('line', { x1: GX, y1: gy(18), x2: GX + GW, y2: gy(18), stroke: GRN, 'stroke-width': 3, 'stroke-dasharray': '12 10', opacity: tv2 }, null, gr); txt(GX + GW - 6, gy(18) - 12, 'new terminal velocity ≈ 18 km/h', 26, GRN, tv2, 'end', 800, gr) }
  if (t >= T0) { const pts = []; const pe = s.p; for (let p = 0; p <= pe + 1e-6; p += .05) pts.push([gx(p), gy(simAt(p)[0] * 3.6)]); pts.push([gx(pe), gy(s.v * 3.6)]);
    el('path', { d: F.path(pts), stroke: GO, 'stroke-width': 7, fill: 'none', 'stroke-linejoin': 'round', filter: 'drop-shadow(0 0 8px rgba(255,213,79,.7))' }, null, gr);
    el('circle', { cx: gx(pe), cy: gy(s.v * 3.6), r: 11, fill: '#fff' }, null, gr);
    if (t >= TOPEN - .1 && t < TOPEN + 3) { const o = 1 - P(t, TOPEN + 2, TOPEN + 3); txt(gx(PH_OPEN) - 16, gy(110), 'parachute opens →', 26, GO, o, 'end', 800, gr) } }
  // live readout
  el('rect', { x: GX + GW - 250, y: GY - 66, width: 270, height: 50, rx: 25, fill: 'rgba(255,213,79,.14)', stroke: GO, 'stroke-width': 2 }, null, gr);
  txt(GX + GW - 115, GY - 30, `${Math.round(s.v * 3.6)} km/h`, 32, GO, 1, 'middle', 900, gr);
}
function render(t) {
  F.frameStart(); const T = F.title; const s = state(t); draw3d(t, s);
  // forces on the diver
  const upk = P(t, TOPEN, TOPEN + 1.6, 'io'); const c = proj(new THREE.Vector3(0, .3 * upk, 0)); const Lw = lerp(165, 115, upk); const fa = t < .3 ? P(t, 0, .3) : 1;
  const hi = (a, b) => t >= wt(a) - .1 && t < wt(b);
  const wA = fa * (t < 4.2 ? .9 : 1), dLen = Math.min(Lw * 2.4, Lw * s.D / g), net = Lw * (s.D - g) / g; // net>0 => upwards
  if (t > .25 && t < wt(131) - .1) {
    arrow(c[0], c[1] + 30, Lw, 1, RED, 'WEIGHT', wA, hi(12, 17) ? 22 : 16);
    arrow(c[0], c[1] - 30, dLen, -1, BLU, t < T0 + .2 && t >= T0 ? '' : 'AIR RESISTANCE', fa * P(t, .5, .9) * (t >= T0 && s.p < .05 ? 0 : 1));
    if (s.D / g > 2.4) txt(c[0] - 40, c[1] - 30 - dLen + 30, '≫', 40, BLU, 1, 'end', 900);
    // resultant force panel at the left
    const ra = t >= wt(47) - .1 ? 1 : 0; if (ra) { const rx = 105, ry = c[1]; const mag = Math.min(Lw * 1.6, Math.abs(net));
      el('rect', { x: rx - 75, y: ry - 200, width: 150, height: 400, rx: 24, fill: 'rgba(6,16,38,.45)', stroke: 'rgba(255,213,79,.4)', 'stroke-width': 2 }); txt(rx, ry - 165, 'RESULTANT', 22, GO, 1, 'middle', 900);
      if (mag < 6) txt(rx, ry + 20, '0', 90, GRN, 1, 'middle', 900); else arrow(rx, ry - (net > 0 ? -mag / 2 : mag / 2), mag, net > 0 ? -1 : 1, GO, '', 1, 18) } }
  // graph
  graph(t, s, P(t, T0, T0 + .6));
  // titles
  T.style.top = '250px'; T.style.textShadow = '0 4px 18px rgba(0,0,0,.7)';
  if (t < wt(12) - .1) T.innerHTML = `<div style="font-size:${140 * P(t, .05, .45, 'back')}px;color:${GO};line-height:1">200 km/h</div><div style="font-size:${66 * P(t, wt(9) - .1, wt(9) + .3, 'back')}px">…and NOT speeding up</div>`;
  else if (t < T0) T.innerHTML = `<div style="font-size:${72 * P(t, wt(14) - .1, wt(14) + .3, 'back')}px">GRAVITY STILL ON</div><div style="font-size:${56 * P(t, wt(17) - .1, wt(17) + .3, 'back')}px;color:${GO}">so what's going on?</div>`;
  else if (t < wt(35) - .1) T.innerHTML = `<div style="font-size:${100 * P(t, T0, T0 + .35, 'back')}px;color:${GO}">JUMP!</div><div style="font-size:${54 * P(t, wt(25) - .1, wt(30) + .3, 'back')}px">only big force: <span style="color:${RED}">weight</span></div><div style="font-size:${54 * P(t, wt(33) - .1, wt(34) + .3, 'back')}px;color:${RED}">→ accelerates ↓</div>`;
  else if (t < wt(58) - .1) T.innerHTML = `<div style="font-size:${58 * P(t, wt(37) - .1, wt(39) + .3, 'back')}px">faster → more <span style="color:${BLU}">air resistance</span></div><div style="font-size:${54 * P(t, wt(48) - .1, wt(51) + .3, 'back')}px;color:${GO}">resultant force ↓</div><div style="font-size:${54 * P(t, wt(54) - .1, wt(56) + .3, 'back')}px;color:${GO}">acceleration ↓</div>`;
  else if (t < wt(83) - .1) T.innerHTML = `<div style="font-size:${64 * P(t, wt(58) - .1, wt(61) + .3, 'back')}px">after <span style="color:${GO}">≈ 12 s</span></div><div style="font-size:${58 * P(t, wt(62) - .1, wt(66) + .3, 'back')}px"><span style="color:${BLU}">air resistance</span> = <span style="color:${RED}">weight</span></div><div style="font-size:${54 * P(t, wt(71) - .1, wt(75) + .3, 'back')}px;color:${GRN}">resultant = 0 → constant speed</div>`;
  else if (t < TOPEN - .1) T.innerHTML = `<div style="font-size:${110 * P(t, wt(84) - .1, wt(85) + .3, 'back')}px;color:${GRN};line-height:1.02">TERMINAL<br>VELOCITY</div>`;
  else if (t < wt(110) - .1) { T.style.top = '230px'; T.innerHTML = `<div style="font-size:${56 * P(t, wt(92) - .1, wt(98) + .3, 'back')}px">bigger area → <span style="color:${BLU}">much more air resistance</span></div><div style="font-size:${54 * P(t, wt(102) - .1, wt(105) + .3, 'back')}px;color:${GO}">resultant force ↑ → slows down</div>` }
  else if (t < F.wt(131) - .1) { T.style.top = '230px'; T.innerHTML = `<div style="font-size:${56 * P(t, wt(113) - .1, wt(115) + .3, 'back')}px">slower → <span style="color:${BLU}">less air resistance</span></div><div style="font-size:${58 * P(t, wt(117) - .1, wt(120) + .3, 'back')}px;color:${GRN}">balanced again: ≈ 18 km/h</div>` }
  F.cta(t, GO); F.captions(t);
}
window.render = render; window.ready = true;
