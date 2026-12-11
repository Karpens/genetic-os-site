import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const { W, H, P, lerp, wt, cl, el, txt } = F;
F.setPill('GCSE CHEMISTRY · STRUCTURE & BONDING');
F.ctaWord = 142; F.ctaText = 'CARBON';
const DIA = '#7fe7ff', GRA = '#b8c0cc', GO = '#ffcf4d', RED = '#ff5d73', WH = '#fff', MUT = '#aab4d4', GRN = '#6ff0a8';
Object.assign(F.KEY, { pencil: GRA, diamond: DIA, atom: GO, carbon: GO, hardest: DIA, soft: GRA, write: GRA, bonded: GO, four: DIA, strong: DIA, covalent: DIA, bonds: DIA, rigid: DIA, giant: DIA, structure: DIA, scratch: RED, break: RED, extremely: DIA, hard: DIA, melting: RED, graphite: GRA, three: GRA, flat: GRA, layers: GRA, hexagons: GRA, weak: RED, forces: RED, slide: GO, slippery: GO, mark: GRA, paper: GRA, fourth: GO, electron: GO, delocalised: GO, conducts: GO, electricity: GO, "doesn't": RED });
F.setBg('radial-gradient(1100px 1400px at 50% 45%,#1a2246 0%,#0b0f24 55%,#04050c 100%)');
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
const cam = new THREE.PerspectiveCamera(36, W / H, .1, 200);
scene.add(new THREE.AmbientLight(0x8899ff, .35)); const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(5, 8, 7); scene.add(key); const rim = new THREE.DirectionalLight(0x66ccff, 1.4); rim.position.set(-6, -2, -5); scene.add(rim);

// ---------- hook objects: pencil + cut diamond
const hook = new THREE.Group(); scene.add(hook);
const pencil = new THREE.Group(); hook.add(pencil);
{ const body = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 3.2, 6), new THREE.MeshStandardMaterial({ color: 0xffc21a, roughness: .45, flatShading: true })); pencil.add(body);
  const wood = new THREE.Mesh(new THREE.CylinderGeometry(.21, .07, .55, 6), new THREE.MeshStandardMaterial({ color: 0xe9c38f, roughness: .8, flatShading: true })); wood.position.y = -1.87; pencil.add(wood);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(.07, .005, .2, 12), new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: .35, metalness: .6 })); tip.position.y = -2.24; pencil.add(tip);
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(.23, .23, .3, 24), new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: .9, roughness: .25 })); ferrule.position.y = 1.75; pencil.add(ferrule);
  const rub = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .3, 24), new THREE.MeshStandardMaterial({ color: 0xff8fa3, roughness: .8 })); rub.position.y = 2.05; pencil.add(rub); }
pencil.position.set(-1.35, 0, 0); pencil.rotation.z = -.35;
const gem = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0, -1.15), new THREE.Vector2(1.05, .05), new THREE.Vector2(1.1, .18), new THREE.Vector2(.62, .58), new THREE.Vector2(0, .58)], 10),
  new THREE.MeshPhysicalMaterial({ color: 0xcff6ff, metalness: .15, roughness: .02, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6, flatShading: true, emissive: 0x0b4a66, emissiveIntensity: .35, envMapIntensity: 2.2 }));
gem.position.set(1.35, -.1, 0); hook.add(gem);

// ---------- diamond lattice (diamond cubic: fcc + (¼,¼,¼) basis), bonds = nearest neighbours
const A = 1.55; const diaPts = [];
{ const fcc = [[0, 0, 0], [0, .5, .5], [.5, 0, .5], [.5, .5, 0]]; const N = 2;
  for (let i = -1; i <= N; i++) for (let j = -1; j <= N; j++) for (let k = -1; k <= N; k++) for (const b of fcc) for (const o of [[0, 0, 0], [.25, .25, .25]]) {
    const p = [(i + b[0] + o[0]) * A, (j + b[1] + o[1]) * A, (k + b[2] + o[2]) * A]; const c = N * A / 2; const q = p.map(v => v - c + A * .125);
    if (Math.hypot(...q) < A * 1.32) diaPts.push(new THREE.Vector3(...q)) } }
const dBond = A * Math.sqrt(3) / 4;
const diamond = new THREE.Group(); scene.add(diamond);
const atomGeo = new THREE.SphereGeometry(.17, 24, 16), bondGeo = new THREE.CylinderGeometry(.045, .045, 1, 10);
function bond(a, b, m, grp) { const mesh = new THREE.Mesh(bondGeo, m); const d = new THREE.Vector3().subVectors(b, a); mesh.scale.y = d.length(); mesh.position.copy(a).addScaledVector(d, .5); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); grp.add(mesh); return mesh }
const dAtoms = diaPts.map(p => { const m = new THREE.Mesh(atomGeo, new THREE.MeshStandardMaterial({ color: 0x9feeff, emissive: 0x0e7fae, emissiveIntensity: .2, roughness: .25, metalness: .2, transparent: true })); m.position.copy(p); diamond.add(m); return m });
const dBonds = []; for (let i = 0; i < diaPts.length; i++) for (let j = i + 1; j < diaPts.length; j++) if (Math.abs(diaPts[i].distanceTo(diaPts[j]) - dBond) < .02) { const m = bond(diaPts[i], diaPts[j], new THREE.MeshStandardMaterial({ color: 0x5fd8ff, emissive: 0x1aa6e0, emissiveIntensity: .5, roughness: .3, transparent: true }), diamond); m.userData = { i, j }; dBonds.push(m) }
// central atom = closest to origin that has 4 neighbours
let cIdx = 0, best = 1e9; diaPts.forEach((p, i) => { const n = dBonds.filter(b => b.userData.i === i || b.userData.j === i).length; if (n === 4 && p.length() < best) { best = p.length(); cIdx = i } });

// ---------- graphite (honeycomb layers, ABAB stacking; bond 0.5, layer gap 1.18 ≈ 3.35/1.42 × 0.5)
const graphite = new THREE.Group(); scene.add(graphite); const layers = []; const gb = .5, gap = 1.18;
const gAtomMat = () => new THREE.MeshStandardMaterial({ color: 0x8d96a6, emissive: 0x20242c, roughness: .35, metalness: .35, transparent: true });
for (let L = 0; L < 3; L++) { const lay = new THREE.Group(); graphite.add(lay); layers.push(lay); const pts = [];
  const a1 = new THREE.Vector2(gb * Math.sqrt(3), 0), a2 = new THREE.Vector2(gb * Math.sqrt(3) / 2, gb * 1.5);
  const sh = L % 2 ? new THREE.Vector2(0, gb) : new THREE.Vector2(0, 0);
  for (let i = -8; i <= 8; i++) for (let j = -6; j <= 6; j++) for (const s of [0, 1]) { const v = a1.clone().multiplyScalar(i).add(a2.clone().multiplyScalar(j)).add(new THREE.Vector2(0, s * gb)).add(sh); if (Math.abs(v.x) < 2.6 && Math.abs(v.y) < 1.9) pts.push(new THREE.Vector3(v.x, (L - 1) * gap, v.y)) }
  lay.userData.pts = pts; lay.userData.atoms = pts.map(p => { const m = new THREE.Mesh(atomGeo, gAtomMat()); m.position.copy(p); lay.add(m); return m });
  lay.userData.bonds = []; for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (Math.abs(pts[i].distanceTo(pts[j]) - gb) < .02) { const m = bond(pts[i], pts[j], new THREE.MeshStandardMaterial({ color: 0x9aa3b5, emissive: 0x30343c, roughness: .4, transparent: true }), lay); m.userData = { i, j }; lay.userData.bonds.push(m) } }
let gIdx = 0; { const pts = layers[2].userData.pts; let b = 1e9; pts.forEach((p, i) => { const n = layers[2].userData.bonds.filter(m => m.userData.i === i || m.userData.j === i).length; const d = Math.hypot(p.x, p.z); if (n === 3 && d < b) { b = d; gIdx = i } }) }
// delocalised electrons (glowing sprites drifting through each layer)
const eTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,240,180,1)'); g.addColorStop(.35, 'rgba(255,200,60,.8)'); g.addColorStop(1, 'rgba(255,180,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c) })();
const elecs = []; let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
for (let L = 0; L < 3; L++) for (let k = 0; k < 16; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: eTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(.5, .5, 1); s.userData = { L, x0: rnd() * 5.2, z: (rnd() - .5) * 3.4, sp: .7 + rnd() * .5 }; layers[L].add(s); elecs.push(s) }
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .35, .5, .78); composer.addPass(bloom); composer.addPass(new OutputPass());
const proj = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H] };

const T_DIA = wt(38) - .3, T_GRA = wt(83) - .2;
function setOp(m, o) { m.material.opacity = o; m.visible = o > .01 }
function draw3d(t) {
  // hook
  const hk = 1 - P(t, T_DIA - .4, T_DIA + .2, 'io'); hook.visible = hk > .01; hook.scale.setScalar(.62 * lerp(.6, 1, hk) * P(t, 0, .5, 'back'));
  pencil.rotation.y = t * .8; gem.rotation.y = -t * .6; gem.rotation.x = .25; hook.position.y = -.35 + Math.sin(t * 1.3) * .05;
  // diamond
  const dIn = P(t, T_DIA - .2, T_DIA + .8, 'back'), dOut = P(t, T_GRA - .4, T_GRA + .3, 'io'); const dv = dIn * (1 - dOut);
  diamond.visible = dv > .01; diamond.scale.setScalar(lerp(.3, 1, dv)); diamond.rotation.set(.35 + Math.sin(t * .3) * .1, t * .32, 0);
  const focus = P(t, wt(40) - .1, wt(40) + .4) * (1 - P(t, wt(53) - .1, wt(55))); // one atom, its 4 bonds
  const scr = t >= wt(62) - .1 && t < wt(73) - .1 ? P(t, wt(63), wt(72), 'io') : 0; // scratching
  const nb = new Set(); dBonds.forEach(b => { if (b.userData.i === cIdx || b.userData.j === cIdx) nb.add(b) });
  const nAt = new Set([cIdx]); nb.forEach(b => { nAt.add(b.userData.i); nAt.add(b.userData.j) });
  dAtoms.forEach((m, i) => { setOp(m, dv * (nAt.has(i) ? 1 : lerp(1, .12, focus))); m.material.emissiveIntensity = i === cIdx ? .2 + 1.6 * focus : .2; m.scale.setScalar(i === cIdx ? 1 + .35 * focus : 1) });
  const sx = lerp(-3, 3, scr);
  dBonds.forEach(b => { const hit = nb.has(b); setOp(b, dv * (hit ? 1 : lerp(1, .1, focus))); b.material.emissiveIntensity = hit ? .25 + 2.2 * focus * (.7 + .3 * Math.sin(t * 12)) : .25;
    const wp = b.getWorldPosition(new THREE.Vector3()); const near = scr > 0 && wp.x < sx && wp.y > .5;
    b.material.color.set(near ? 0xff5d73 : 0x5fd8ff); b.material.emissive.set(near ? 0xff2244 : 0x1aa6e0); if (near) b.material.emissiveIntensity = 2 });
  // graphite
  const gIn = P(t, T_GRA - .1, T_GRA + .9, 'back'); graphite.visible = gIn > .01; graphite.scale.setScalar(lerp(.3, 1, gIn));
  graphite.rotation.set(lerp(.5, .2, P(t, T_GRA, wt(97), 'io')), -.5 + t * .05 - T_GRA * .05, 0);
  const gf = P(t, wt(85) - .1, wt(85) + .4) * (1 - P(t, wt(92) - .1, wt(93))); const sep = P(t, wt(97), wt(102), 'io') * (1 - P(t, wt(108), wt(110)));
  const slide = t >= wt(108) - .1 ? Math.sin(P(t, wt(110), wt(116), 'lin') * Math.PI * 1.5) * .9 + P(t, wt(110), wt(113)) * 0 : 0;
  layers.forEach((lay, L) => { lay.position.y = (L - 1) * sep * .35; lay.position.x = L === 2 ? slide : L === 0 ? -slide * .5 : 0;
    const ud = lay.userData; const nbg = new Set(); ud.bonds.forEach(b => { if (L === 2 && (b.userData.i === gIdx || b.userData.j === gIdx)) nbg.add(b) }); const na = new Set([gIdx]); nbg.forEach(b => { na.add(b.userData.i); na.add(b.userData.j) });
    ud.atoms.forEach((m, i) => { const hl = L === 2 && na.has(i); setOp(m, gIn * (hl ? 1 : lerp(1, .15, gf))); m.material.emissive.set(L === 2 && i === gIdx && gf > 0 ? 0xffcf4d : 0x20242c); m.material.emissiveIntensity = L === 2 && i === gIdx ? 1.4 * gf + .2 : 1 });
    ud.bonds.forEach(b => { const hl = nbg.has(b); setOp(b, gIn * (hl ? 1 : lerp(1, .15, gf))); b.material.emissive.set(hl && gf > 0 ? 0xffcf4d : 0x30343c); b.material.emissiveIntensity = hl ? 1.6 * gf + .3 : 1 }) });
  const eOn = P(t, wt(133) - .1, wt(135) + .3) * (1 - P(t, wt(140), wt(140) + .4) * .6);
  elecs.forEach(s => { const u = s.userData; s.position.set(((u.x0 + t * u.sp * 1.4) % 5.2) - 2.6, (u.L - 1) * gap, u.z); s.material.opacity = eOn; s.visible = eOn > .01 });
  // camera
  const shot = t < T_DIA ? [0, .1, 9.5] : t < T_GRA ? [0, .3, lerp(15, 13.5, P(t, wt(53), wt(58), 'io'))] : [0, 1.2, lerp(17.5, 16, P(t, T_GRA, wt(97), 'io'))];
  cam.position.set(...shot); cam.lookAt(0, -.15, 0); cam.updateMatrixWorld();
  bloom.strength = t < T_DIA ? .45 : t < T_GRA ? .3 : .25 + .3 * eOn;
  composer.render();
}
const box = (x, y, w, h, col, a) => el('rect', { x, y, width: w, height: h, rx: 26, fill: 'rgba(8,12,30,.72)', stroke: col, 'stroke-width': 3, opacity: a });
function render(t) {
  F.frameStart(); const T = F.title; T.style.textShadow = '0 4px 18px rgba(0,0,0,.7)'; draw3d(t);
  if (t < wt(13) - .1) { T.innerHTML = `<div style="font-size:${76 * P(t, .05, .45, 'back')}px;line-height:1.05"><span style="color:${GRA}">PENCIL</span> = <span style="color:${DIA}">DIAMOND</span>?</div><div style="font-size:${60 * P(t, wt(9) - .1, wt(12) + .3, 'back')}px;color:${GO}">exactly the same atom</div>`;
    const a = P(t, .3, .7); txt(270, 1420, 'graphite', 44, GRA, a); txt(810, 1420, 'diamond', 44, DIA, a) }
  else if (t < T_DIA - .1) { const c = P(t, wt(13) - .1, wt(13) + .35, 'back'); T.innerHTML = `<div style="display:inline-block;width:${230 * c}px;height:${230 * c}px;border-radius:30px;background:rgba(255,207,77,.12);border:4px solid ${GO};position:relative"><div style="position:absolute;top:10%;left:12%;font-size:${40 * c}px;color:${GO}">6</div><div style="font-size:${140 * c}px;line-height:${230 * c}px;color:${GO}">C</div></div><div style="font-size:${56 * c}px;color:${GO};margin-top:6px">CARBON</div>`;
    const h = P(t, wt(19) - .1, wt(21) + .3, 'back'), s = P(t, wt(25) - .1, wt(29) + .3, 'back'); txt(800, 1380, 'HARDEST NATURAL', 40 * h, DIA, 1); txt(800, 1430, 'MATERIAL', 40 * h, DIA, 1); txt(270, 1380, 'SOFT ENOUGH', 40 * s, GRA, 1); txt(270, 1430, 'TO WRITE WITH', 40 * s, GRA, 1) }
  else if (t < wt(53) - .1) { T.innerHTML = `<div style="font-size:${84 * P(t, wt(38) - .1, wt(39) + .3, 'back')}px;color:${DIA}">DIAMOND</div><div style="font-size:${56 * P(t, wt(44) - .1, wt(47) + .3, 'back')}px">each C: <span style="color:${DIA}">4 strong covalent bonds</span></div>`;
    if (t > wt(44)) { const a = P(t, wt(44), wt(45)); [0, 1, 2, 3].forEach(k => { const x = 540 + (k - 1.5) * 120; el('circle', { cx: x, cy: 1340, r: 42, fill: 'rgba(127,231,255,.15)', stroke: DIA, 'stroke-width': 4, opacity: a * P(t, wt(44) + k * .12, wt(44) + k * .12 + .2) }); txt(x, 1356, k + 1, 44, DIA, a * P(t, wt(44) + k * .12, wt(44) + k * .12 + .2)) }) } }
  else if (t < wt(62) - .1) T.innerHTML = `<div style="font-size:${76 * P(t, wt(59) - .1, wt(61) + .3, 'back')}px;color:${DIA};line-height:1.02">GIANT COVALENT<br>STRUCTURE</div><div style="font-size:${52 * P(t, wt(56) - .1, wt(58) + .3, 'back')}px;color:${MUT}">rigid · 3D · every atom locked in</div>`;
  else if (t < wt(73) - .1) T.innerHTML = `<div style="font-size:${70 * P(t, wt(62) - .1, wt(63) + .3, 'back')}px;color:${RED}">TO SCRATCH IT…</div><div style="font-size:${56 * P(t, wt(68) - .1, wt(72) + .3, 'back')}px">break <span style="color:${RED}">lots of strong bonds</span></div>`;
  else if (t < T_GRA - .1) T.innerHTML = `<div style="font-size:${96 * P(t, wt(75) - .1, wt(76) + .3, 'back')}px;color:${DIA}">VERY HARD</div><div style="font-size:${60 * P(t, wt(79) - .1, wt(82) + .3, 'back')}px;color:${RED}">very high melting point 🔥</div>`;
  else if (t < wt(97) - .1) T.innerHTML = `<div style="font-size:${84 * P(t, wt(84) - .1, wt(84) + .3, 'back')}px;color:${GRA}">GRAPHITE</div><div style="font-size:${56 * P(t, wt(88) - .1, wt(91) + .3, 'back')}px">each C: <span style="color:${GO}">only 3 bonds</span></div><div style="font-size:${56 * P(t, wt(93) - .1, wt(96) + .3, 'back')}px;color:${GRA}">flat layers of hexagons ⬡</div>`;
  else if (t < wt(108) - .1) { T.innerHTML = `<div style="font-size:${58 * P(t, wt(99) - .1, wt(101) + .3, 'back')}px">no covalent bonds <span style="color:${RED}">between layers</span></div><div style="font-size:${62 * P(t, wt(105) - .1, wt(107) + .3, 'back')}px;color:${RED}">only weak forces</div>`;
    const a = P(t, wt(103), wt(104) + .3); for (const yy of [-.5, .5]) { const [, y] = proj(new THREE.Vector3(0, yy * (gap + .35 * P(t, wt(97), wt(102))), 0)); el('line', { x1: 150, y1: y, x2: 930, y2: y, stroke: RED, 'stroke-width': 5, 'stroke-dasharray': '6 14', 'stroke-linecap': 'round', opacity: a }) } }
  else if (t < wt(129) - .1) { T.innerHTML = `<div style="font-size:${66 * P(t, wt(108) - .1, wt(112) + .3, 'back')}px;color:${GO}">LAYERS SLIDE ⇄</div><div style="font-size:${58 * P(t, wt(118) - .1, wt(122) + .3, 'back')}px">soft &amp; <span style="color:${GO}">slippery</span></div>`;
    const a = P(t, wt(124), wt(128) + .3, 'lin'); if (a > 0) { el('rect', { x: 200, y: 1290, width: 680, height: 120, rx: 14, fill: '#f4efe2', opacity: Math.min(1, a * 4) }); const pts = []; for (let i = 0; i <= 60 * a; i++) { const u = i / 60; pts.push([240 + u * 600, 1350 + Math.sin(u * 22) * 26 * Math.sin(u * 3.1)]) } if (pts.length > 1) el('path', { d: F.path(pts), stroke: '#3a3f47', 'stroke-width': 9, fill: 'none', 'stroke-linecap': 'round' }) } }
  else if (t < wt(140) - .1) T.innerHTML = `<div style="font-size:${60 * P(t, wt(131) - .1, wt(133) + .3, 'back')}px">spare <span style="color:${GO}">4th electron</span></div><div style="font-size:${66 * P(t, wt(135) - .1, wt(135) + .4, 'back')}px;color:${GO}">DELOCALISED</div><div style="font-size:${60 * P(t, wt(137) - .1, wt(139) + .3, 'back')}px">→ conducts electricity ⚡</div>`;
  else if (t < wt(142) - .1) { T.style.top = '250px'; const a = P(t, wt(140) - .1, wt(140) + .3, 'back');
    const row = (l, d, g, y, gc = GRN, dc = RED) => { txt(150, y, l, 36, MUT, a, 'start', 800); txt(620, y, d, 40, dc, a, 'middle', 900); txt(880, y, g, 40, gc, a, 'middle', 900) };
    box(90, 300, 900, 360, 'rgba(255,255,255,.2)', a); txt(620, 370, 'DIAMOND', 44, DIA, a); txt(880, 370, 'GRAPHITE', 44, GRA, a);
    row('bonds per C', '4', '3', 450, GRA, DIA); row('hardness', 'very hard', 'soft', 525, GRA, DIA); row('conducts?', 'NO', 'YES', 600) }
  F.cta(t, GO); F.captions(t);
}
window.render = render; window.ready = true;
