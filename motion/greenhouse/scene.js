import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const { W, H, P, lerp, wt, cl, el, txt } = F;
F.setPill('GCSE GEOGRAPHY · CLIMATE CHANGE');
F.ctaWord = 132; F.ctaText = 'HEAT';
const ICE = '#8fd3ff', GO = '#ffd54a', IR = '#ff5a4e', GR = '#6ff0a8', WH = '#fff', MUT = '#b7c3dc', SM = '#c9c9c9';
Object.assign(F.KEY, { greenhouse: GR, minus: ICE, eighteen: ICE, fifteen: GR, sunlight: GO, short: GO, wave: GO, warms: GO, ground: GO, long: IR, infrared: IR, carbon: SM, dioxide: SM, methane: SM, water: ICE, vapour: ICE, absorb: IR, emit: IR, directions: IR, back: IR, warmer: IR, natural: GR, need: GR, fossil: SM, fuels: SM, eighty: GO, twenty: IR, traps: IR, heat: IR, enhanced: IR, global: IR, warming: IR });
F.setBg('linear-gradient(180deg,#050a1c 0%,#0b1a3d 45%,#173a6b 70%,#1e4c80 100%)');
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
const cam = new THREE.PerspectiveCamera(36, W / H, .1, 300);
cam.position.set(0, .4, 10.5); cam.lookAt(0, .5, 0); cam.updateMatrixWorld();
scene.add(new THREE.AmbientLight(0x9ab8ff, .45)); const sunL = new THREE.DirectionalLight(0xfff1c8, 2.2); sunL.position.set(-4, 8, 4); scene.add(sunL);
// Earth surface: a huge sphere whose top is at y = -1.9
const ER = 40, GY = -1.9;
const earthMat = new THREE.MeshStandardMaterial({ color: 0xd6ecff, roughness: .8, emissive: 0x000000 });
const earth = new THREE.Mesh(new THREE.SphereGeometry(ER, 128, 64), earthMat); earth.position.set(0, GY - ER, 0); scene.add(earth);
const atmo = new THREE.Mesh(new THREE.SphereGeometry(ER + 3.6, 128, 64), new THREE.MeshBasicMaterial({ color: 0x4fa3ff, transparent: true, opacity: .1, depthWrite: false, side: THREE.BackSide })); atmo.position.copy(earth.position); scene.add(atmo);
const sun = new THREE.Mesh(new THREE.SphereGeometry(.55, 32, 24), new THREE.MeshBasicMaterial({ color: 0xffe9a0 })); sun.position.set(-1.95, 2.75, -1); scene.add(sun);
// factory
const fac = new THREE.Group(); scene.add(fac); fac.position.set(-1.5, GY, 1);
{ const m = new THREE.MeshStandardMaterial({ color: 0x5d6470, roughness: .7 }); const b = new THREE.Mesh(new THREE.BoxGeometry(.9, .45, .5), m); b.position.y = .22; fac.add(b); for (const x of [-.25, .15]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, .8, 16), m); c.position.set(x, .7, 0); fac.add(c) } }
// molecules
const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: .3, metalness: .1, emissive: 0xff4a2a, emissiveIntensity: 0 });
function molecule(type) { const g = new THREE.Group(); const add = (r, c, x, y) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat(c)); s.position.set(x, y, 0); g.add(s) };
  if (type === 'CO2') { add(.11, 0x333333, 0, 0); add(.1, 0xe53935, -.18, 0); add(.1, 0xe53935, .18, 0) }
  else if (type === 'CH4') { add(.11, 0x333333, 0, 0); for (const [x, y] of [[.14, .1], [-.14, .1], [.06, -.15], [-.08, -.12]]) add(.065, 0xffffff, x, y) }
  else { add(.11, 0xe53935, 0, 0); add(.065, 0xffffff, -.14, -.1); add(.065, 0xffffff, .14, -.1) }
  g.userData.type = type; scene.add(g); return g }
let sd = 4242; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const MOLS = []; const types = ['CO2', 'CH4', 'H2O', 'CO2', 'H2O', 'CO2', 'H2O', 'CH4'];
types.forEach((ty, i) => { const g = molecule(ty); const p = new THREE.Vector3(lerp(-2.3, 2.3, (i + .5) / types.length) + (rnd() - .5) * .3, lerp(-.6, 1.7, rnd()), (rnd() - .5) * .6); MOLS.push({ g, home: p, born: wt(47) + [0, 3, 5, 1, 5, 1, 5, 3][i] * .15 + (ty === 'CO2' ? 0 : ty === 'CH4' ? wt(50) - wt(47) : wt(52) - wt(47)), extra: false }) });
for (let i = 0; i < 9; i++) { const g = molecule('CO2'); const p = new THREE.Vector3(lerp(-2.4, 2.4, rnd()), lerp(-.7, 1.8, rnd()), (rnd() - .5) * .6); MOLS.push({ g, home: p, born: lerp(wt(96), wt(117), i / 9), extra: true }) }
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .55, .6, .72)); composer.addPass(new OutputPass());
const proj = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };
const molPos = (m, t) => m.extra && t < m.born + 1.4 ? new THREE.Vector3(-1.45 + (m.home.x + 1.45) * P(t, m.born, m.born + 1.4, 'io'), lerp(GY + .85, m.home.y, P(t, m.born, m.born + 1.4, 'io')), lerp(1, m.home.z, P(t, m.born, m.born + 1.4))) : m.home.clone().add(new THREE.Vector3(Math.sin(t * .7 + m.home.x * 3) * .05, Math.sin(t * .9 + m.home.y * 4) * .06, 0));
// ---------- photon schedule (deterministic, screen space)
const groundY = x => { const [, y] = proj(new THREE.Vector3((x - 540) / 120, GY + .02, 0)); return y };
const T_SW = wt(19) - .2, T_LW = wt(39) - .2, T_GAS = wt(54) - .1, T_RE = wt(59) - .1, T_ENH = wt(118) - .2;
const PH = [];
{ let s2 = 777; const r2 = () => (s2 = (s2 * 16807) % 2147483647) / 2147483647;
  for (let t0 = T_SW; t0 < 60; t0 += .3) PH.push({ k: 'sw', t0, gx: lerp(120, 960, r2()) });
  for (let t0 = T_LW; t0 < 60; t0 += .27) { const gx = lerp(120, 960, r2()); const ang = -Math.PI / 2 + (r2() - .5) * .7; const pAbs = t0 < T_GAS ? 0 : t0 < T_ENH ? .5 : .8; const hit = r2() < pAbs; const mol = Math.floor(r2() * 1000); const outAng = r2() * Math.PI * 2; PH.push({ k: 'lw', t0, gx, ang, hit, mol, outAng }) } }
function wavy(x, y, dx, dy, L, lam, amp, ph) { const pts = []; const nx = -dy, ny = dx; for (let s = 0; s <= L; s += 4) { const o = amp * Math.sin((s / lam) * Math.PI * 2 + ph) * Math.min(1, s / 18, (L - s) / 18); pts.push([x - dx * s + nx * o, y - dy * s + ny * o]) } return F.path(pts) }
function drawPhotons(t, sunXY) {
  const live = MOLS.filter(m => t >= m.born + (m.extra ? 1.4 : .4));
  for (const p of PH) { const age = t - p.t0; if (age < 0 || age > 3.5) continue;
    if (p.k === 'sw') { const gy = groundY(p.gx); const dx = p.gx - sunXY[0], dy = gy - sunXY[1], d = Math.hypot(dx, dy); const s = age * 950; if (s > d + 40) continue; const hx = sunXY[0] + dx / d * Math.min(s, d), hy = sunXY[1] + dy / d * Math.min(s, d);
      el('path', { d: wavy(hx, hy, dx / d, dy / d, Math.min(90, s), 13, 7, -age * 40), stroke: GO, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', opacity: s > d ? 1 - (s - d) / 40 : 1 }) }
    else { const gy = groundY(p.gx); let hx, hy, dx, dy, op = 1;
      if (p.hit && live.length) { const m = live[p.mol % live.length]; const [mx, my] = proj(molPos(m, t)); const ddx = mx - p.gx, ddy = my - gy, d = Math.hypot(ddx, ddy); const s = age * 620;
        if (s < d) { dx = ddx / d; dy = ddy / d; hx = p.gx + dx * s; hy = gy + dy * s }
        else { const ta = p.t0 + d / 620; if (t - ta < .35) m.flash = Math.max(m.flash || 0, 1 - (t - ta) / .35); if (t < T_RE + 0) continue; const s2 = (age - d / 620 - .15) * 560; if (s2 < 0) continue; dx = Math.cos(p.outAng); dy = Math.sin(p.outAng); hx = mx + dx * s2; hy = my + dy * s2; if (dy > 0 && hy > groundY(hx)) continue; op = 1 } }
      else { dx = Math.cos(p.ang); dy = Math.sin(p.ang); const s = age * 620; hx = p.gx + dx * s; hy = gy + dy * s }
      if (hy < -80 || hx < -80 || hx > W + 80) continue;
      el('path', { d: wavy(hx, hy, dx, dy, 120, 38, 11, -age * 18), stroke: IR, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', opacity: op }) } }
}
function draw3d(t) {
  const warm = P(t, wt(13) - .2, wt(16), 'io'); earthMat.color.set(0xd6ecff).lerp(new THREE.Color(0x1d5e36), warm);
  const glow = t > T_ENH ? .06 * P(t, T_ENH, T_ENH + 4) : 0; earthMat.emissive.set(0xff6a2a); earthMat.emissiveIntensity = glow;
  fac.visible = t >= wt(90) - .3; fac.scale.setScalar(Math.max(.01, P(t, wt(90) - .3, wt(90) + .3, 'back')));
  for (const m of MOLS) { const a = P(t, m.born, m.born + .4, 'back'); m.g.visible = t >= m.born; m.g.scale.setScalar(Math.max(.01, a) * 1.5); m.g.position.copy(molPos(m, t)); m.g.rotation.z = t * .8 + m.home.x; m.g.rotation.y = t * .5;
    const f = m.flash || 0; m.g.children.forEach(c => c.material.emissiveIntensity = f * 2.2); m.flash = 0 }
  composer.render();
}
function thermo(t) { const x = 975, y0 = 1230, y1 = 760; const tv = t < wt(13) - .2 ? -18 : lerp(-18, 15, P(t, wt(13) - .2, wt(16), 'io')) + (t > T_ENH ? 2.5 * P(t, T_ENH, T_ENH + 4) : 0); const yy = lerp(y0, y1, (tv + 25) / 50);
  el('rect', { x: x - 20, y: y1 - 20, width: 40, height: y0 - y1 + 40, rx: 20, fill: 'rgba(255,255,255,.12)', stroke: 'rgba(255,255,255,.5)', 'stroke-width': 3 }); el('circle', { cx: x, cy: y0 + 30, r: 34, fill: tv < 0 ? ICE : IR }); el('rect', { x: x - 11, y: yy, width: 22, height: y0 + 10 - yy, rx: 11, fill: tv < 0 ? ICE : IR });
  for (const v of [-20, 0, 20]) { const y = lerp(y0, y1, (v + 25) / 50); el('line', { x1: x - 34, y1: y, x2: x - 22, y2: y, stroke: WH, 'stroke-width': 3, opacity: .6 }); txt(x - 40, y + 9, v + '°', 26, MUT, .9, 'end', 700) }
  txt(x, y1 - 40, `${Math.round(tv)}°C`, 38, tv < 0 ? ICE : t > T_ENH + 1 ? IR : GR, 1, 'middle', 900); if (t > T_ENH + 1) txt(x, y1 - 84, '↑', 44, IR, P(t, T_ENH + 1, T_ENH + 1.5)) }
function render(t) {
  F.frameStart(); const T = F.title; T.style.textShadow = '0 4px 18px rgba(0,0,0,.8)'; const sunXY = proj(sun.position); drawPhotons(t, sunXY); draw3d(t); T.style.top = '250px'; thermo(t);
  // molecule labels
  const lab = P(t, wt(48), wt(49)) * (1 - P(t, wt(70), wt(72))); if (lab > 0) { const seen = new Set(); MOLS.slice(0, 8).forEach(m => { const ty = m.g.userData.type; if (seen.has(ty) || t < m.born + .3) return; seen.add(ty); const [x, y] = proj(molPos(m, t)); txt(x, y - 42, { CO2: 'CO₂', CH4: 'CH₄', H2O: 'H₂O' }[ty], 34, WH, lab, 'middle', 900) }) }
  // titles
  if (t < wt(13) - .2) T.innerHTML = `<div style="font-size:${140 * P(t, .05, .45, 'back')}px;color:${ICE};line-height:1">−18 °C</div><div style="font-size:${54 * P(t, wt(0), wt(3) + .3, 'back')}px">without the <span style="color:${GR}">greenhouse effect</span></div>`;
  else if (t < T_SW) T.innerHTML = `<div style="font-size:${140 * P(t, wt(13) - .2, wt(16) + .2, 'back')}px;color:${GR};line-height:1">≈ 15 °C</div><div style="font-size:54px;opacity:${P(t, wt(17), wt(17) + .3)}">here's why</div>`;
  else if (t < wt(35) - .1) T.innerHTML = `<div style="font-size:${64 * P(t, T_SW, T_SW + .3, 'back')}px;color:${GO}">SUNLIGHT: short-wave</div><div style="font-size:${54 * P(t, wt(27) - .1, wt(34) + .3, 'back')}px">passes through → warms the ground</div>`;
  else if (t < wt(45) - .1) T.innerHTML = `<div style="font-size:${62 * P(t, wt(36) - .1, wt(37) + .3, 'back')}px">warm Earth gives off</div><div style="font-size:${62 * P(t, wt(41) - .1, wt(44) + .3, 'back')}px;color:${IR}">long-wave infrared ↑</div>`;
  else if (t < wt(72) - .1) T.innerHTML = `<div style="font-size:${64 * P(t, wt(45) - .1, wt(46) + .3, 'back')}px;color:${GR}">GREENHOUSE GASES</div><div style="font-size:${56 * P(t, wt(54) - .1, wt(58) + .3, 'back')}px"><span style="color:${IR}">absorb</span> infrared…</div><div style="font-size:${56 * P(t, wt(59) - .1, wt(65) + .3, 'back')}px">…re-emit in <span style="color:${IR}">all directions</span></div>`;
  else if (t < wt(87) - .1) T.innerHTML = `<div style="font-size:${58 * P(t, wt(72) - .1, wt(77) + .3, 'back')}px">lower atmosphere stays <span style="color:${IR}">warmer</span></div><div style="font-size:${64 * P(t, wt(80) - .1, wt(82) + .3, 'back')}px;color:${GR}">NATURAL greenhouse effect ✓</div>`;
  else if (t < T_ENH) { const ppm = Math.round(lerp(280, 420, P(t, wt(110), wt(117), 'io'))); T.innerHTML = `<div style="font-size:${60 * P(t, wt(91) - .1, wt(93) + .3, 'back')}px;color:${SM}">burning fossil fuels</div><div style="font-size:${96 * P(t, wt(96) - .1, wt(97) + .3, 'back')}px;line-height:1.05">CO₂ <span style="color:${ppm > 400 ? IR : GO}">${ppm}${ppm >= 420 ? '+' : ''}</span></div><div style="font-size:${44 * P(t, wt(104) - .1, wt(106) + .3)}px;color:${MUT}">parts per million (${ppm <= 280 ? 'pre-industrial' : ppm >= 420 ? 'today' : '…'})</div>` }
  else if (t < F.wt(132) - .1) T.innerHTML = `<div style="font-size:${58 * P(t, wt(118) - .1, wt(123) + .3, 'back')}px">more gas → <span style="color:${IR}">more heat trapped</span></div><div style="font-size:${66 * P(t, wt(126) - .1, wt(128) + .3, 'back')}px;color:${IR}">ENHANCED greenhouse effect</div><div style="font-size:${52 * P(t, wt(130) - .1, wt(131) + .3, 'back')}px">→ global warming</div>`;
  F.cta(t, IR); F.captions(t);
}
window.render = render; window.ready = true;
