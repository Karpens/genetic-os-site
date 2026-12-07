import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const { W, H, P, lerp, wt, cl, el, txt, path } = F;
F.setPill('A-LEVEL BIOLOGY · HAEMOGLOBIN');
F.ctaWord = 121; F.ctaText = 'BOHR';
const RED = '#ff4d6d', CY = '#5ce1ff', GO = '#ffd166', CO = '#c9a7ff';
Object.assign(F.KEY, { blood: RED, clever: GO, lungs: CY, haemoglobin: RED, "haemoglobin's": RED, grabs: CY, oxygen: CY, muscles: RED, go: RED, four: GO, first: GO, shape: GO, changes: GO, easily: CY, cooperative: GO, binding: GO, 's-shaped': GO, high: CY, saturated: CY, respiring: RED, tissue: RED, low: RED, released: RED, carbon: CO, dioxide: CO, acidic: CO, affinity: RED, falls: RED, right: GO, bohr: GO, effect: GO, unloaded: RED, needed: CY });
F.setBg('radial-gradient(900px 1300px at 50% 42%,#3a0f22 0%,#160610 60%,#070205 100%)');
// ---------- three ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.85;
const scene = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
const cam = new THREE.PerspectiveCamera(36, W / H, 0.1, 200);
scene.add(new THREE.AmbientLight(0xffffff, .3)); const key = new THREE.DirectionalLight(0xffeef2, 1.5); key.position.set(3, 5, 6); scene.add(key); const rim = new THREE.PointLight(0x5ce1ff, 40, 30); rim.position.set(-4, -2, 3); scene.add(rim);
let s = 11; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
// red blood cells (biconcave discs)
const prof = []; for (let i = 0; i <= 24; i++) { const r = i / 24; prof.push(new THREE.Vector2(r * 1.0, 0.18 + 0.22 * Math.pow(r, 2) - 0.38 * Math.pow(r, 4) * (r > 0.9 ? 1 : 1) )); }
const prof2 = prof.map(v => new THREE.Vector2(v.x, Math.max(0.02, v.y))); const full = [...prof2.map(v => new THREE.Vector2(v.x, v.y)).reverse(), ...prof2.map(v => new THREE.Vector2(v.x, -v.y))];
const rbcGeo = new THREE.LatheGeometry(full.map(v => new THREE.Vector2(Math.max(0.001, v.x), v.y)), 48);
const rbc = new THREE.InstancedMesh(rbcGeo, new THREE.MeshPhysicalMaterial({ color: 0xc8102e, roughness: .35, clearcoat: .6, sheen: 1, sheenColor: new THREE.Color(0xff6b81) }), 60); scene.add(rbc);
const cells = [...Array(60)].map(() => ({ x: (rnd() - .5) * 9, y: (rnd() - .5) * 16, z: -rnd() * 30, rx: rnd() * 6, ry: rnd() * 6, sp: .6 + rnd() * .6 }));
// haemoglobin: four subunits, each a lumpy blob with a heme site
const hb = new THREE.Group(); scene.add(hb);
const blobGeo = (() => { let g = new THREE.IcosahedronGeometry(1, 5); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g); const p = g.attributes.position; const v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + .08 * Math.sin(v.x * 5.1 + v.y * 3.3) + .06 * Math.sin(v.y * 6.7 + v.z * 4.1) + .05 * Math.sin(v.z * 7.3 + v.x * 2.2); v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z) } g.computeVertexNormals(); return g })();
const SUB = [[-.78, .62, .25, 0xd7263d], [.78, .62, -.25, 0xff5c8a], [-.78, -.62, -.25, 0xff5c8a], [.78, -.62, .25, 0xd7263d]];
const subs = SUB.map(([x, y, z, c]) => { const m = new THREE.Mesh(blobGeo, new THREE.MeshPhysicalMaterial({ color: c, roughness: .42, clearcoat: .5, clearcoatRoughness: .3, sheen: .25, sheenColor: new THREE.Color(0xffc2d1) })); m.position.set(x, y, z); m.scale.setScalar(.82); hb.add(m); return m });
const heme = SUB.map(([x, y, z]) => { const d = new THREE.Vector3(x, y, z).normalize(); const m = new THREE.Mesh(new THREE.TorusGeometry(.2, .06, 16, 40), new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 1.2 })); m.position.copy(new THREE.Vector3(x, y, z).addScaledVector(d, .78)); m.lookAt(m.position.clone().add(d)); hb.add(m); return { m, d, base: new THREE.Vector3(x, y, z) } });
// O2 molecules (two glowing atoms) and CO2
const mkO2 = () => { const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: 0x5ce1ff, emissive: 0x2bb8e6, emissiveIntensity: 1.3, roughness: .3 }); for (const sx of [-1, 1]) { const a = new THREE.Mesh(new THREE.SphereGeometry(.17, 24, 16), mat); a.position.x = sx * .14; g.add(a) } scene.add(g); return g };
const O2 = [...Array(4)].map(mkO2); const FREE = [...Array(14)].map(mkO2);
const mkCO2 = () => { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.SphereGeometry(.16, 20, 14), new THREE.MeshStandardMaterial({ color: 0x3a3a46, roughness: .4 })); g.add(c); for (const sx of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.14, 20, 14), new THREE.MeshStandardMaterial({ color: 0xc9a7ff, emissive: 0x7b4dff, emissiveIntensity: .7 })); o.position.x = sx * .27; g.add(o) } scene.add(g); return g };
const CO2 = [...Array(12)].map(mkCO2); const co2d = CO2.map(() => ({ a: rnd() * 6.28, b: rnd() * 3 - 1.5, r: 2.2 + rnd() * 1.4, ph: rnd() * 6 }));
const freeD = FREE.map(() => ({ a: rnd() * 6.28, b: rnd() * 3 - 1.5, r: 2.4 + rnd() * 1.3, ph: rnd() * 6 }));
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, cam)); const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .5, .5, .75); composer.addPass(bloom); composer.addPass(new OutputPass());
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), E = new THREE.Euler();
function siteWorld(i, shape) { const h = heme[i]; return h.base.clone().multiplyScalar(1 + .12 * shape).addScaledVector(h.d, .78 + .32) }
function draw3d(t) {
  // red blood cell river (hook)
  const rA = 1 - P(t, 1.5, 2.3);
  rbc.visible = rA > 0.01; hb.visible = t > 1.4;
  cells.forEach((c, i) => { const z = c.z + t * 6 * c.sp; E.set(c.rx + t * .5, c.ry + t * .3, 0); Q.setFromEuler(E); V.set(c.x, c.y, ((z + 30) % 34) - 30); SC.setScalar(.9 * rA + .001); M.compose(V, Q, SC); rbc.setMatrixAt(i, M) }); rbc.instanceMatrix.needsUpdate = true;
  // camera
  const ang = -.4 + .05 * t; const R = lerp(lerp(16, 13.5, P(t, 1.4, 2.6, 'io')), 14, P(t, 16.8, 17.6, 'io')) - lerp(0, 1.0, P(t, 7.2, 8.4, 'io') * (1 - P(t, 16, 17, 'io')));
  cam.position.set(Math.sin(ang) * R, 1.2 + Math.sin(t * .2) * .4, Math.cos(ang) * R); cam.lookAt(0, 0.9, 0); cam.updateMatrixWorld();
  // shape change: subunits shift and turn after the first O2 binds
  const shape = P(t, wt(35) - 0.1, wt(39) + 0.4, 'io');
  subs.forEach((m, i) => { const [x, y, z] = SUB[i]; m.position.set(x, y, z).multiplyScalar(1 + .12 * shape); m.rotation.set(shape * .35 * (i % 2 ? 1 : -1), shape * .5, 0) });
  heme.forEach((h, i) => { h.m.position.copy(h.base.clone().multiplyScalar(1 + .12 * shape).addScaledVector(h.d, .78)); h.m.lookAt(h.m.position.clone().add(h.d)); h.m.material.emissiveIntensity = 1.2 + (t > wt(27) && t < wt(30) ? 1.5 * Math.abs(Math.sin(t * 5)) : 0) });
  hb.rotation.y = t * .18; hb.updateMatrixWorld();
  // bound O2 per phase: 0 lungs bind (1.8-4.3), muscles release (4.4-6.2), reset, cooperative from 11.1
  const bindT = i => { if (t < 7.0) return [2.0 + i * .35, 4.6 + i * .2]; return [i === 0 ? wt(32) : wt(42) + (i - 1) * .4, 999] };
  O2.forEach((g, i) => { const [tb, tu] = bindT(i); const site = hb.localToWorld(siteWorld(i, shape)); const far = site.clone().add(site.clone().normalize().multiplyScalar(3.2));
    const dur = t > 7 && i === 0 ? 1.2 : .7; let p;
    if (t < tb - dur) { g.visible = t < 7 || t >= wt(30); g.position.copy(far) }
    else if (t < tb) { g.visible = true; p = P(t, tb - dur, tb, 'io'); g.position.lerpVectors(far, site, p) }
    else if (t < tu) { g.visible = true; g.position.copy(site) }
    else { p = P(t, tu, tu + .9, 'io'); g.visible = p < 1; g.position.lerpVectors(site, far.clone().multiplyScalar(1.4), p) }
    if (t > 6.6 && t < wt(30)) g.visible = false;
    g.lookAt(cam.position); g.scale.setScalar(1.2) });
  // free O2 drifting around in the lungs, and CO2 around later
  FREE.forEach((g, i) => { const d = freeD[i]; const on = (t > 1.6 && t < 4.6) ? 1 : 0; g.visible = on > 0; g.position.set(Math.cos(d.a + t * .4) * d.r, d.b + Math.sin(t + d.ph) * .3, Math.sin(d.a + t * .4) * d.r) });
  const co = t >= wt(81) - 0.2 && t < wt(102); CO2.forEach((g, i) => { const d = co2d[i]; g.visible = co; const a = P(t, wt(82) + i * .08, wt(82) + i * .08 + .8); g.position.set(Math.cos(d.a + t * .5) * d.r * lerp(2.2, 1, a), d.b + Math.sin(t * 1.3 + d.ph) * .3, Math.sin(d.a + t * .5) * d.r * lerp(2.2, 1, a)); g.rotation.set(t + d.ph, t * .7, 0) });
  composer.render();
}
// ---------- dissociation curve ----------
const sat = (p, p50) => { const n = 2.7, a = Math.pow(p / p50, n); return 100 * a / (1 + a) };
const GX = p => 170 + p * 55, GY = v => 1300 - v * 7.2; // pO2 0..14 kPa, saturation 0..100%
function curve(p50, col, o = 1, prog = 1, dash) { const pts = []; for (let p = 0; p <= 14 * prog; p += .05) pts.push([GX(p), GY(sat(p, p50))]); if (pts.length > 1) el('path', { d: path(pts), fill: 'none', stroke: col, 'stroke-width': 9, 'stroke-linecap': 'round', opacity: o, filter: dash ? '' : `drop-shadow(0 0 12px ${col})`, ...(dash ? { 'stroke-dasharray': dash, 'stroke-width': 6 } : {}) }) }
function axes(a) {
  el('line', { x1: GX(0), y1: GY(0), x2: GX(14.3), y2: GY(0), stroke: '#f3d7de', 'stroke-width': 4, opacity: a }); el('line', { x1: GX(0), y1: GY(0), x2: GX(0), y2: GY(104), stroke: '#f3d7de', 'stroke-width': 4, opacity: a });
  for (const v of [0, 50, 100]) txt(GX(0) - 16, GY(v) + 12, v + '%', 30, '#e8b9c5', a, 'end', 700);
  for (const p of [0, 4, 8, 12]) txt(GX(p), GY(0) + 44, p, 30, '#e8b9c5', a, 'middle', 700);
  txt(GX(14.3), GY(0) + 90, 'partial pressure of O₂ (kPa)', 32, '#f3d7de', a, 'end', 800); txt(GX(0) + 14, GY(104), '% saturation of haemoglobin', 32, '#f3d7de', a, 'start', 800);
}
function marker(p, p50, label, col, a, below) { const y = GY(sat(p, p50)); el('line', { x1: GX(p), y1: GY(0), x2: GX(p), y2: y, stroke: col, 'stroke-width': 4, 'stroke-dasharray': '10 8', opacity: a }); el('circle', { cx: GX(p), cy: y, r: 18 * a, fill: col, stroke: '#fff', 'stroke-width': 4 }); txt(GX(p) + (below ? 30 : -24), y + (below ? 10 : 70), label, 40, col, a, below ? 'start' : 'end') }
function render(t) {
  F.frameStart(); const T = F.title;
  const show3d = t < 17.3 || (t >= wt(81) - 0.3 && t < wt(102) - 0.2);
  document.getElementById('c').style.opacity = show3d ? 1 : 0.0; if (show3d) draw3d(t);
  // titles over 3D
  if (t < wt(5) - 0.1) T.innerHTML = `<div style="font-size:${84 * P(t, 0, .4, 'back')}px;line-height:1.05">YOUR BLOOD DOES<br><span style="color:${GO}">SOMETHING CLEVER</span></div>`;
  else if (t < wt(11) - 0.1) T.innerHTML = `<div style="font-size:72px">IN THE <span style="color:${CY}">LUNGS</span></div><div style="font-size:${110 * P(t, wt(9) - .1, wt(9) + .3, 'back')}px;color:${CY}">GRAB O₂</div>`;
  else if (t < wt(18) - 0.1) T.innerHTML = `<div style="font-size:72px">IN THE <span style="color:${RED}">MUSCLES</span></div><div style="font-size:${110 * P(t, wt(14) - .1, wt(14) + .3, 'back')}px;color:${RED}">LET IT GO</div>`;
  else if (t < wt(22) - 0.1) T.innerHTML = `<div style="font-size:${120 * P(t, wt(18) - .1, wt(18) + .3, 'back')}px;color:${GO}">HOW?</div>`;
  else if (t < wt(30) - 0.1) T.innerHTML = `<div style="font-size:70px">1 HAEMOGLOBIN</div><div style="font-size:${110 * P(t, wt(27) - .1, wt(27) + .3, 'back')}px;color:${CY}">4 × O₂</div>`;
  else if (t < wt(47) - 0.1) { const s2 = P(t, wt(36) - .1, wt(36) + .3, 'back'), s3 = P(t, wt(44) - .1, wt(44) + .3, 'back');
    T.innerHTML = `<div style="font-size:66px;color:${CY}">1ST O₂ BINDS</div><div style="font-size:${66 * s2}px;color:${GO}">→ SHAPE CHANGES</div><div style="font-size:${66 * s3}px;color:${CY}">→ 2ND, 3RD, 4TH: EASIER</div>` }
  else if (t < 17.3) T.innerHTML = `<div style="font-size:${100 * P(t, wt(47) - .1, wt(48) + .3, 'back')}px;color:${GO};line-height:1.05">COOPERATIVE<br>BINDING</div>`;
  // graph phases
  if (t >= 17.3 && !(t >= wt(81) - 0.3 && t < wt(102) - 0.2)) {
    const a = P(t, 17.3, 17.8); axes(a);
    const shift = t >= wt(102) - 0.2 ? P(t, wt(103) - .1, wt(107) + .3, 'io') : 0; const p50 = lerp(3.5, 5.0, shift);
    if (shift > 0) curve(3.5, '#f3d7de', .5, 1, '14 12');
    curve(p50, RED, 1, P(t, wt(53), wt(55) + .4, 'io'));
    const lungA = P(t, wt(56) - .1, wt(58) + .3), tisA = P(t, wt(72) - .1, wt(74) + .3);
    if (lungA > 0) { marker(13, p50, `LUNGS ${Math.round(sat(13, p50))}%`, CY, lungA) }
    if (tisA > 0) { marker(3, p50, `TISSUE ${Math.round(sat(3, p50))}%`, RED, tisA, true) }
    const rel = P(t, wt(77) - .1, wt(80) + .3) * (t < wt(81) ? 1 : 0);
    if (rel > 0) { el('path', { d: `M${GX(13) + 40} ${GY(sat(13, 3.5))} C ${GX(10)} ${GY(80)} ${GX(6)} ${GY(60)} ${GX(3) + 30} ${GY(sat(3, 3.5)) - 30}`, fill: 'none', stroke: GO, 'stroke-width': 6, 'stroke-dasharray': '2000', 'stroke-dashoffset': 2000 * (1 - rel) }); txt(GX(8), GY(78), 'O₂ released', 40, GO, rel) }
    if (t >= wt(102) - 0.2) {
      const sa = P(t, wt(104), wt(107) + .3); if (sa > 0) { el('path', { d: `M${GX(5.2)} ${GY(55)} L${GX(7)} ${GY(55)}`, stroke: GO, 'stroke-width': 8, 'stroke-linecap': 'round', opacity: sa }); el('path', { d: `M${GX(7)} ${GY(55) - 16} L${GX(7.6)} ${GY(55)} L${GX(7)} ${GY(55) + 16}Z`, fill: GO, opacity: sa }); txt(GX(7.9), GY(55) + 14, 'shift right', 40, GO, sa, 'start') }
      const ex = P(t, wt(113) - .1, wt(116) + .3); if (ex > 0) { el('line', { x1: GX(3) - 26, y1: GY(sat(3, 3.5)), x2: GX(3) - 26, y2: GY(sat(3, 5.0)), stroke: GO, 'stroke-width': 14, 'stroke-linecap': 'round', opacity: ex }); txt(GX(3) - 44, (GY(sat(3, 3.5)) + GY(sat(3, 5.0))) / 2 + 12, `+${Math.round(sat(3, 3.5) - sat(3, 5.0))}%`, 40, GO, ex, 'end') }
      T.innerHTML = t < wt(108) - .1 ? `<div style="font-size:64px">MORE CO₂ → <span style="color:${GO}">CURVE SHIFTS RIGHT</span></div>` : `<div style="font-size:${120 * P(t, wt(108) - .1, wt(110) + .3, 'back')}px;color:${GO}">BOHR EFFECT</div><div style="font-size:48px;opacity:${P(t, wt(112), wt(112) + .3)}">more O₂ unloaded in tissues</div>`;
    } else if (t >= 17.3) T.innerHTML = `<div style="font-size:${78 * P(t, wt(53) - .1, wt(54) + .3, 'back')}px;color:${GO}">S-SHAPED CURVE</div><div style="font-size:40px;margin-top:10px;opacity:${P(t, wt(53), wt(54) + .3)}">the oxygen dissociation curve</div>`;
  }
  // CO2 in 3D
  if (t >= wt(81) - 0.3 && t < wt(102) - 0.2) { T.innerHTML = `<div style="font-size:${84 * P(t, wt(81) - .1, wt(83) + .3, 'back')}px;color:${CO}">+ CO₂</div><div style="font-size:${64 * P(t, wt(94) - .1, wt(95) + .3, 'back')}px">pH ↓ <span style="color:${CO}">(more acidic)</span></div><div style="font-size:${60 * P(t, wt(98) - .1, wt(101) + .3, 'back')}px;color:${RED}">O₂ affinity ↓</div>` }
  F.cta(t, GO); if (t >= wt(121) - .1) F.ov.setAttribute('opacity', .2);
  F.captions(t);
}
window.render = render; window.ready = true;
